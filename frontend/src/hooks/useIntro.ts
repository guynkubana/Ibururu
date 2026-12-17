import { useCallback, useEffect, useRef, useState } from 'react'
import { timing } from '../config/site'

/** The intro (plates rolling in): plays on load, and again when the site is unlocked. */
export function useIntro() {
  const [intro, setIntro] = useState(true)
  const timer = useRef<number | undefined>(undefined)

  const stopLater = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setIntro(false), timing.introMs)
  }, [])

  useEffect(() => {
    stopLater()
    return () => window.clearTimeout(timer.current)
  }, [stopLater])

  const play = useCallback(() => {
    setIntro(true)
    stopLater()
  }, [stopLater])

  return { intro, play }
}
