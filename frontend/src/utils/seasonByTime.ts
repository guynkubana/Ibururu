import { clock } from '../config/site'

export type Season = 'dawn' | 'twilight'

/*
  The theme the site opens in follows the time in Kigali (the clock on the page):
  dawn from 12:00 am to 11:59 am, twilight from 12:00 pm to 11:59 pm.
  The visitor can still switch it themselves afterwards.
*/

const hourFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: clock.timeZone,
  hour: '2-digit',
  hourCycle: 'h23',
})

/** The hour in Kigali, 0 to 23. */
export function kigaliHour(date: Date): number {
  const hour = hourFormatter.formatToParts(date).find((part) => part.type === 'hour')?.value
  return Number(hour) % 24
}

/** Dawn before noon, twilight from noon on. */
export const seasonForHour = (hour: number): Season => (hour < 12 ? 'dawn' : 'twilight')

/** The theme to open in at this moment. */
export const seasonAt = (date: Date): Season => seasonForHour(kigaliHour(date))
