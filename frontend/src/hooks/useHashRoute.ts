import { useEffect, useState } from 'react'
import { HOME_HREF, POLICIES_HREF, policyLinks } from '../data/navigation'

export type View = 'home' | 'contact' | 'shop' | 'film' | 'lookbook' | 'checkout' | 'policies'

/** The pages of the live site and the address (hash) that opens each one. */
export const PAGE_HREFS = {
  contact: '#contact',
  shop: '#shop',
  film: '#film',
  lookbook: '#lookbook',
  checkout: '#checkout',
} as const satisfies Partial<Record<View, string>>

const VIEW_BY_HASH = new Map<string, View>(
  Object.entries(PAGE_HREFS).map(([view, href]) => [href, view as View]),
)

/** #policies and each section (#terms, #shipping…) open the policies page. */
const POLICY_HASHES = new Set([POLICIES_HREF, ...policyLinks.map((link) => link.href)])

export const isPolicyHash = (hash: string) => POLICY_HASHES.has(hash)

function viewFor(hash: string, live: boolean): View {
  if (isPolicyHash(hash)) return 'policies'
  if (!live) return 'home'
  return VIEW_BY_HASH.get(hash) ?? 'home'
}

/**
 * Reads the address hash. While the site is not live, typed page addresses
 * (#shop, #contact…) are ignored and removed; the policies stay reachable.
 */
function readHash(live: boolean): string {
  const hash = window.location.hash
  if (!live && hash && hash !== HOME_HREF && !isPolicyHash(hash)) {
    try {
      history.replaceState(null, '', window.location.pathname + window.location.search)
    } catch {
      /* history blocked: the page still shows the holding view */
    }
    return ''
  }
  return hash
}

/** Which page to show, from the address hash. */
export function useHashRoute(live: boolean) {
  const [hash, setHash] = useState(() => readHash(live))

  useEffect(() => {
    const onChange = () => setHash(readHash(live))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [live])

  return { view: viewFor(hash, live), hash }
}
