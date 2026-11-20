import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { executeCommand } from './commandExecutor.ts'
import { handleCors } from '../_shared/cors.ts'
import { verifyAuth, getSupabaseClient } from '../_shared/supabase.ts'

serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  try {
    const { supabase, user } = await verifyAuth(req)

    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { command, deviceId, missionId } = await req.json()

    if (!command || !deviceId || !missionId) {
      return new Response(JSON.stringify({ error: 'Missing required fields: command, deviceId, missionId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get device info
    const { data: device, error: deviceError } = await supabase
      .from('devices')
      .select('*')
      .eq('id', deviceId)
      .single()

    if (deviceError || !device) {
      return new Response(JSON.stringify({ error: 'Device not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get mission
    const { data: mission, error: missionError } = await supabase
      .from('missions')
      .select('*')
      .eq('id', missionId)
      .single()

    if (missionError || !mission) {
      return new Response(JSON.stringify({ error: 'Mission not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Verify user has access to this mission
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || (mission.role !== 'tutorial' && mission.role !== profile.role)) {
      return new Response(JSON.stringify({ error: 'Unauthorized for this mission' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Execute command
    const result = await executeCommand(
      command,
      { ...device, id: deviceId },
      missionId,
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      user.id
    )

    // Handle XP rewards
    if (result.xp && result.xp > 0) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('xp, level')
        .eq('id', user.id)
        .single()

      const newXP = (profile?.xp || 0) + result.xp
      const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1
      const oldLevel = profile?.level || 1

      await supabase
        .from('profiles')
        .update({ xp: newXP, level: newLevel })
        .eq('id', user.id)

      // Check for level up
      if (newLevel > oldLevel) {
        await supabase
          .from('profiles')
          .update({ skill_points: (profile.skill_points || 0) + (newLevel - oldLevel) })
          .eq('id', user.id)
      }
    }

    // Update mission progress
    if (result.nextStep === 'advance') {
      const { data: progress } = await supabase
        .from('progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('mission_id', missionId)
        .single()

      if (progress) {
        const newStep = Math.min(progress.current_step + 1, 99)
        await supabase
          .from('progress')
          .update({
            current_step: newStep,
            completed_steps: [...(progress.completed_steps || []), 'step-' + progress.current_step],
            xp_earned: (progress.xp_earned || 0) + (result.xp || 0),
          })
          .eq('id', progress.id)

        // Check if mission complete
        const { data: mission } = await supabase
          .from('missions')
          .select('steps')
          .eq('id', missionId)
          .single()

        if (newStep >= (mission?.steps?.length || 0)) {
          await supabase
            .from('progress')
            .update({ completed: true, completed_at: new Date().toISOString() })
            .eq('id', progress.id)

          await supabase
            .from('profiles')
            .update({ xp: (profile.xp || 0) + (mission.xp_reward || 0) })
            .eq('id', user.id)
        }
      }
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}