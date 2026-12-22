import { describe, expect, it } from 'vitest'
import { isValidPass, makePass, passCookie, readCookie } from './middleware'

const SECRET = 'test-secret-0123456789'
const NOW = 1_800_000_000_000

describe('the pass cookie', () => {
  it('accepts a pass it signed until it expires', async () => {
    const pass = await makePass(SECRET, NOW + 1000)
    expect(await isValidPass(SECRET, pass, NOW)).toBe(true)
    expect(await isValidPass(SECRET, pass, NOW + 1000)).toBe(false)
  })

  it('refuses edited, home-made or foreign passes', async () => {
    const pass = await makePass(SECRET, NOW + 1000)
    const [, signature] = pass.split('.')
    expect(await isValidPass(SECRET, `${NOW + 999_999}.${signature}`, NOW)).toBe(false)
    expect(await isValidPass(SECRET, 'true', NOW)).toBe(false)
    expect(await isValidPass(SECRET, `${NOW + 1000}.`, NOW)).toBe(false)
    expect(await isValidPass('another-secret', pass, NOW)).toBe(false)
    expect(await isValidPass('', pass, NOW)).toBe(false)
    expect(await isValidPass(SECRET, undefined, NOW)).toBe(false)
  })

  it('is HttpOnly, Secure and SameSite', () => {
    expect(passCookie('x')).toBe('ibururu_pass=x; Path=/; HttpOnly; Secure; SameSite=Lax')
  })

  it('reads one cookie from the header', () => {
    expect(readCookie('a=1; ibururu_pass=9.ab; b=2', 'ibururu_pass')).toBe('9.ab')
    expect(readCookie(null, 'ibururu_pass')).toBeUndefined()
  })
})
