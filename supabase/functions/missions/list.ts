import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { handleCors, corsHeaders } from '../_shared/cors.ts'
import { verifyAuth } from '../_shared/supabase.ts'

serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  try {
    const { supabase, user } = await verifyAuth(req)
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    const { data: missions, error } = await supabase
      .from('missions')
      .select('id, role, map_type, difficulty, title, description, xp_reward, seed')
      .or(`role.eq.${profile.role},role.eq.tutorial`)
      .order('difficulty')

    if (error) throw error

    return new Response(JSON.stringify({ missions }), {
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