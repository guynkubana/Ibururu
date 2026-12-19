/*
  Checks a typed password against a fingerprint made by `npm run hash-password`
  (scripts/hash-password.mjs), so the password itself is never in the website code.

  Fingerprint format: scheme:iterations:salt:hash, salt and hash in hex.
  Keep it in step with scripts/hash-password.mjs.

  Needs a secure page (https, or localhost while developing): elsewhere browsers
  turn crypto.subtle off and every password is refused.
*/

const SCHEME = 'pbkdf2-sha256'
const HEX = /^(?:[0-9a-f]{2})+$/i

interface PasswordHash {
  iterations: number
  salt: string
  hash: string
}

/** Reads a fingerprint; null when it is missing or not in the right format. */
function parsePasswordHash(value: string): PasswordHash | null {
  const [scheme, rounds, salt = '', hash = ''] = value.trim().split(':')
  const iterations = Number(rounds)
  if (scheme !== SCHEME || !Number.isInteger(iterations) || iterations < 1) return null
  if (!HEX.test(salt) || !HEX.test(hash)) return null
  return { iterations, salt: salt.toLowerCase(), hash: hash.toLowerCase() }
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return bytes
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** True when the typed password matches the fingerprint. */
export async function checkPassword(password: string, fingerprint: string): Promise<boolean> {
  const stored = parsePasswordHash(fingerprint)
  if (!stored || !password || !globalThis.crypto?.subtle) return false
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
      'deriveBits',
    ])
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(stored.salt), iterations: stored.iterations },
      key,
      (stored.hash.length / 2) * 8,
    )
    return toHex(bits) === stored.hash
  } catch {
    return false
  }
}
