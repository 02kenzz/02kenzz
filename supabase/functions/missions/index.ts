import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { handleCors, corsHeaders } from '../_shared/cors.ts'
import { verifyAuth } from '../_shared/supabase.ts'

serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  const url = new URL(req.url)
  const pathParts = url.pathname.split('/').filter(Boolean)
  const missionId = pathParts[pathParts.length - 1]

  try {
    const { supabase, user } = await verifyAuth(req)
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    // List missions: GET /functions/v1/missions
    if (req.method === 'GET' && missionId === 'missions') {
      const { data: missions, error } = await supabase
        .from('missions')
        .select('id, role, map_type, difficulty, title, description, xp_reward, seed')
        .or(`role.eq.${profile.role},role.eq.tutorial`)
        .order('difficulty')

      if (error) throw error

      return new Response(JSON.stringify({ missions }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get mission: GET /functions/v1/missions/:id
    if (req.method === 'GET' && missionId !== 'missions') {
      const { data: mission, error } = await supabase
        .from('missions')
        .select('*')
        .eq('id', missionId)
        .single()

      if (error || !mission) throw new Error('Mission not found')

      if (mission.role !== 'tutorial' && mission.role !== profile.role) {
        throw new Error('Unauthorized for this mission')
      }

      const expectedHmac = await crypto.subtle.sign(
        'HMAC',
        await crypto.subtle.importKey('raw', new TextEncoder().encode('dev-secret-key'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
        new TextEncoder().encode(mission.seed)
      )
      const expectedHex = Array.from(new Uint8Array(expectedHmac)).map(b => b.toString(16).padStart(2, '0')).join('')
      if (expectedHex !== mission.seed_hmac) {
        throw new Error('Seed validation failed')
      }

      const { data: progress } = await supabase
        .from('progress')
        .select('*')
        .eq('user_id', user.id)
        .eq('mission_id', missionId)
        .single()

      return new Response(JSON.stringify({ mission, progress }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    const status = e instanceof Error && e.name === 'AuthError' ? 401 : 400
    return new Response(JSON.stringify({ error: e.message }), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})