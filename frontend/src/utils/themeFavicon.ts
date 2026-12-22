/*
  The browser-tab icon follows the visitor's light / dark setting.
  To change the pictures, replace the two files in public/ (same names, square PNG):
    favicon-light.png  shown on LIGHT tabs, so a dark-coloured logo
    favicon-dark.png   shown on DARK tabs, so a light-coloured logo
*/
export const FAVICON = { light: '/favicon-light.png', dark: '/favicon-dark.png' } as const

const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Which picture a tab of this colour needs. */
export const faviconFor = (darkTab: boolean): string => (darkTab ? FAVICON.dark : FAVICON.light)

/** Points the page's themed icon (<link rel="icon" data-themed>) at the right picture, now and whenever the setting changes. */
export function followTabTheme(): void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"][data-themed]')
  if (!link || typeof window.matchMedia !== 'function') return
  const query = window.matchMedia(DARK_QUERY)
  const update = () => {
    link.href = faviconFor(query.matches)
  }
  update()
  query.addEventListener('change', update)
}
