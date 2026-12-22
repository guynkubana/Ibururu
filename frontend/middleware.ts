import { next, rewrite } from '@vercel/functions/middleware'
import { PASS_COOKIE, isStoreOpen, isValidPass, readCookie } from './server/gate.ts'

/*
  Runs on Vercel before a page or the shop's code is sent. While Coming Soon Mode is
  on and the visitor has no valid pass, "/" answers with the holding page only and the
  shop's code (assets/index-*.js) is refused: nothing of the shop reaches the browser.
*/
export const config = { matcher: ['/', '/index.html', '/assets/:path*'] }

const NO_STORE = { 'cache-control': 'private, no-store' }

export default async function middleware(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url)
  const shopCode = pathname.startsWith('/assets/index-')
  const page = pathname === '/' || pathname === '/index.html'
  if (!page && !shopCode) return next()

  const allowed =
    (await isValidPass(process.env.GATE_SECRET ?? '', readCookie(request.headers.get('cookie'), PASS_COOKIE))) ||
    (await isStoreOpen(
      process.env.VITE_MUGIKARI_API || 'https://api.mugikari.xyz/api/public',
      process.env.VITE_MUGIKARI_STORE || 'Ibururu',
      process.env.DROP_LIVE === 'true',
    ))

  if (allowed) return page ? next({ headers: NO_STORE }) : next()
  if (page) return rewrite(new URL('/holding.html', request.url), { headers: NO_STORE })
  return new Response('Not found', { status: 404, headers: NO_STORE })
}
