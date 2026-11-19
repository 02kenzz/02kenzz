const SECRET_KEY = 'dev-secret-key-change-in-production'

async function getKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(SECRET_KEY),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
  return keyMaterial
}

export async function generateSeedHMAC(seed: string): Promise<string> {
  const key = await getKey()
  const encoder = new TextEncoder()
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(seed))
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function verifySeedHMAC(seed: string, hmac: string): Promise<boolean> {
  const expected = await generateSeedHMAC(seed)
  return expected === hmac
}