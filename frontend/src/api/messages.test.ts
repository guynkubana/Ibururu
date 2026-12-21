import { describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { soldOutLabel, soldOutText } from './messages'

describe('sold out message', () => {
  it('reads the piece Mugikari names', () => {
    const error = new ApiError('OUT_OF_STOCK', 'Variant "White / S" is out of stock', 400)
    expect(soldOutLabel(error)).toBe('White / S')
  })

  it('gives nothing when no piece is named', () => {
    expect(soldOutLabel(new ApiError('OUT_OF_STOCK', 'Out of stock', 400))).toBe('')
  })

  it('says the piece has just sold out, with the contact details', () => {
    const text = soldOutText('test tee, White / S')
    expect(text).toMatch(/^test tee, White \/ S has just sold out\. Remove it from your bag to continue\./)
    expect(text).toContain('WhatsApp')
  })

  it('still reads well without a name', () => {
    expect(soldOutText('')).toMatch(/^A piece in your bag has just sold out\./)
  })
})
