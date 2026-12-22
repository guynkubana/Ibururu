import { checkPassword } from '../src/utils/passwordHash.ts'
import { PASS_HOURS, makePass, passCookie } from '../server/gate.ts'

/*
  POST /api/unlock {"password": "..."}: checks the drop password on Vercel's server
  against DROP_PASSWORD_HASH (no VITE_: it never reaches the browser) and, when it is
  right, sets the signed pass cookie. Wrong passwords wait a second, to slow guessing.
*/
export const config = { runtime: 'edge' }

const MAX_PASSWORD = 128
const WRONG_DELAY_MS = 1000
const json = (status: number, body: object, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  })

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json(405, { error: 'method' }, { allow: 'POST' })
  const secret = process.env.GATE_SECRET ?? ''
  const fingerprint = process.env.DROP_PASSWORD_HASH ?? ''
  if (secret.length < 32 || !fingerprint) return json(503, { error: 'not set up' })

  let password = ''
  try {
    const body = (await request.json()) as { password?: unknown }
    if (typeof body.password === 'string') password = body.password
  } catch {
    /* not JSON: treated as a wrong password */
  }

  if (!password || password.length > MAX_PASSWORD || !(await checkPassword(password, fingerprint))) {
    await new Promise((resolve) => setTimeout(resolve, WRONG_DELAY_MS))
    return json(401, { ok: false })
  }
  const pass = await makePass(secret, Date.now() + PASS_HOURS * 3_600_000)
  return json(200, { ok: true }, { 'set-cookie': passCookie(pass) })
}
