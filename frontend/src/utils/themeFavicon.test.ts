import { describe, expect, it } from 'vitest'
import { FAVICON, faviconFor } from './themeFavicon'

describe('faviconFor', () => {
  it('gives dark tabs the light-coloured logo and light tabs the dark-coloured one', () => {
    expect(faviconFor(true)).toBe(FAVICON.dark)
    expect(faviconFor(false)).toBe(FAVICON.light)
  })
})
