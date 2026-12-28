export type Season = 'dawn' | 'twilight'

/*
  The theme the site opens in follows the visitor's own clock, wherever they are:
  dawn from 12:00 am to 11:59 am, twilight from 12:00 pm to 11:59 pm.
  The visitor can still switch it themselves afterwards (click the IBURURU wordmark).
*/

/** Dawn before noon, twilight from noon on. */
export const seasonForHour = (hour: number): Season => (hour < 12 ? 'dawn' : 'twilight')

/** The theme to open in at this moment, by the hour on the visitor's device. */
export const seasonAt = (date: Date): Season => seasonForHour(date.getHours())
