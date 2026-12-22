/*
  THE SERVER GATE (runs on Vercel, never in the visitor's browser)
  Shared by middleware.ts and api/unlock.ts.

  - The site is open when Mugikari's Coming Soon Mode is off.
  - Otherwise a visitor needs the pass cookie, which only /api/unlock gives out after
    checking the password. The cookie is signed with GATE_SECRET, so it can't be made
    or edited by hand, and HttpOnly, so the page's own code can't read it.
*/

export const PASS_COOKIE = 'ibururu_pass'
/** how long a pass lasts */
export const PASS_HOURS = 12

const encoder = new TextEncoder()

const toHex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('')

async function hmac(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ])
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(text)))
}

/** Compares without stopping at the first difference, so timing gives nothing away. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** A pass valid until `expiresAt` (ms): "expiry.signature". */
export async function makePass(secret: string, expiresAt: number): Promise<string> {
  return `${expiresAt}.${await hmac(secret, `pass:${expiresAt}`)}`
}

/** True for a pass this server signed that has not expired. Any edit breaks the signature. */
export async function isValidPass(secret: string, pass: string | undefined, now = Date.now()): Promise<boolean> {
  if (!secret || !pass) return false
  const [time, signature = ''] = pass.split('.')
  const expiresAt = Number(time)
  if (!Number.isInteger(expiresAt) || expiresAt <= now) return false
  return sameText(signature, await hmac(secret, `pass:${expiresAt}`))
}

/** One cookie's value from a Cookie header. */
export function readCookie(header: string | null, name: string): string | undefined {
  for (const part of (header ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=')
  }
  return undefined
}

/** The Set-Cookie value for a new pass: gone when the browser closes, or after PASS_HOURS. */
export function passCookie(pass: string): string {
  return `${PASS_COOKIE}=${pass}; Path=/; HttpOnly; Secure; SameSite=Lax`
}

/**
 * Asks Mugikari whether Coming Soon Mode is off. Only a clear "off" opens the site;
 * when Mugikari can't be reached, `fallbackOpen` (DROP_LIVE) decides.
 */
export async function isStoreOpen(apiBase: string, storeName: string, fallbackOpen: boolean): Promise<boolean> {
  try {
    const response = await fetch(`${apiBase}/store?storeName=${encodeURIComponent(storeName)}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500),
    })
    if (!response.ok) return fallbackOpen
    const data = (await response.json()) as { store?: { comingSoon?: unknown } }
    return data.store?.comingSoon === false
  } catch {
    return fallbackOpen
  }
}
