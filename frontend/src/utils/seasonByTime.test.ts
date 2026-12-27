import { describe, expect, it } from 'vitest'
import { kigaliHour, seasonAt, seasonForHour } from './seasonByTime'

describe('seasonForHour', () => {
  it('is dawn from midnight to 11:59 am and twilight from noon to 11:59 pm', () => {
    expect(seasonForHour(0)).toBe('dawn')
    expect(seasonForHour(11)).toBe('dawn')
    expect(seasonForHour(12)).toBe('twilight')
    expect(seasonForHour(23)).toBe('twilight')
  })
})

describe('seasonAt', () => {
  // Kigali is UTC+2 all year
  it('reads the hour in Kigali, not on the visitor’s device', () => {
    expect(kigaliHour(new Date('2026-12-27T22:30:00Z'))).toBe(0)
    expect(seasonAt(new Date('2026-12-27T21:59:00Z'))).toBe('twilight') // 11:59 pm in Kigali
    expect(seasonAt(new Date('2026-12-27T22:00:00Z'))).toBe('dawn') // 12:00 am
    expect(seasonAt(new Date('2026-12-28T09:59:00Z'))).toBe('dawn') // 11:59 am
    expect(seasonAt(new Date('2026-12-28T10:00:00Z'))).toBe('twilight') // 12:00 pm
  })
})
