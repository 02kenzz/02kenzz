import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export interface FlagVerificationResult {
  valid: boolean
  xp: number
  flagId?: string
  error?: string
}

export async function verifyFlag(
  supabaseUrl: string,
  supabaseKey: string,
  missionId: string,
  submittedFlag: string
): Promise<FlagVerificationResult> {
  const supabase = createClient(supabaseUrl, supabaseKey)

  const { data: flags, error } = await supabase
    .from('missions')
    .select('flags')
    .eq('id', missionId)
    .single()

  if (error || !flags) {
    return { valid: false, xp: 0, error: 'Mission not found' }
  }

  const flagsArray = flags.flags as Array<{ id: string; flag_hash: string; xp: number }>
  if (!flagsArray || flagsArray.length === 0) {
    return { valid: false, xp: 0, error: 'No flags configured for this mission' }
  }

  for (const flag of flagsArray) {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode('dev-secret-key-change-in-production'),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign', 'verify']
    )

    const submittedHash = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(submittedFlag))
    const submittedHex = Array.from(new Uint8Array(submittedHash))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')

    if (timingSafeEqual(submittedHex, flag.flag_hash)) {
      return { valid: true, xp: flag.xp, flagId: flag.id }
    }
  }

  return { valid: false, xp: 0, error: 'Invalid flag' }
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}