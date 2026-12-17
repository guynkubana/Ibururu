import { useCallback, useLayoutEffect, useState } from 'react'

export type Season = 'dawn' | 'twilight'

const SEASON_ATTRIBUTE = 'data-season'
const DARK_QUERY = '(prefers-color-scheme: dark)'

/** Starts in twilight when the device is in dark mode, otherwise dawn. */
function initialSeason(): Season {
  return window.matchMedia?.(DARK_QUERY).matches ? 'twilight' : 'dawn'
}

/** Dawn / twilight: sets data-season on <html>, which switches the theme tokens in global.css. */
export function useSeason() {
  const [season, setSeason] = useState<Season>(initialSeason)

  useLayoutEffect(() => {
    document.documentElement.setAttribute(SEASON_ATTRIBUTE, season)
  }, [season])

  const toggle = useCallback(() => {
    setSeason((current) => (current === 'dawn' ? 'twilight' : 'dawn'))
  }, [])

  return { season, toggle }
}
