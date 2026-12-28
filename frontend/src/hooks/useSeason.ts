import { useCallback, useLayoutEffect, useState } from 'react'
import { seasonAt, type Season } from '../utils/seasonByTime'

export type { Season }

const SEASON_ATTRIBUTE = 'data-season'

/** Opens in dawn before noon on the visitor’s clock and in twilight after (see utils/seasonByTime). */
const initialSeason = (): Season => seasonAt(new Date())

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
