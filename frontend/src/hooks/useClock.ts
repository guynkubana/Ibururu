import { useEffect, useState } from 'react'
import { clock } from '../config/site'

const formatter = new Intl.DateTimeFormat(clock.locale, {
  timeZone: clock.timeZone,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
})

function readClock() {
  const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {}
  for (const part of formatter.formatToParts(new Date())) parts[part.type] = part.value
  return {
    /** e.g. "17/12/2026" */
    date: `${parts.day}/${parts.month}/${parts.year}`,
    /** e.g. "9:41:07 am" */
    time: `${parts.hour}:${parts.minute}:${parts.second} ${(parts.dayPeriod ?? '').toLowerCase()}`,
  }
}

/** The time and date in Kigali, updated every second. */
export function useClock() {
  const [now, setNow] = useState(readClock)

  useEffect(() => {
    const id = window.setInterval(() => setNow(readClock()), clock.tickMs)
    return () => window.clearInterval(id)
  }, [])

  return now
}
