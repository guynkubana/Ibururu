import { describe, expect, it } from 'vitest'
import { seasonAt, seasonForHour } from './seasonByTime'

describe('seasonForHour', () => {
  it('is dawn from midnight to 11:59 am and twilight from noon to 11:59 pm', () => {
    expect(seasonForHour(0)).toBe('dawn')
    expect(seasonForHour(11)).toBe('dawn')
    expect(seasonForHour(12)).toBe('twilight')
    expect(seasonForHour(23)).toBe('twilight')
  })
})

describe('seasonAt', () => {
  // new Date(y, m, d, h, min) is in the device's own time zone, like a visitor's clock
  it('reads the hour on the visitor’s own clock', () => {
    expect(seasonAt(new Date(2026, 11, 28, 0, 0))).toBe('dawn') // 12:00 am
    expect(seasonAt(new Date(2026, 11, 28, 11, 59))).toBe('dawn') // 11:59 am
    expect(seasonAt(new Date(2026, 11, 28, 12, 0))).toBe('twilight') // 12:00 pm
    expect(seasonAt(new Date(2026, 11, 28, 23, 59))).toBe('twilight') // 11:59 pm
  })
})
