import { describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { isPieceError, ORDER_TEXT, orderErrorText, soldOutLabel, soldOutText } from './messages'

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

describe('refused orders', () => {
  const nameOf = (label: string) => (label === 'White / S' ? 'test tee, White / S' : label)
  const fail = (code: ConstructorParameters<typeof ApiError>[0], message = '') => new ApiError(code, message, 400)

  it('names the sold-out piece in full', () => {
    const text = orderErrorText(fail('OUT_OF_STOCK', 'Variant "White / S" is out of stock'), nameOf)
    expect(text).toMatch(/^test tee, White \/ S has just sold out\./)
  })

  it('says a view-only or removed piece is no longer available', () => {
    const text = orderErrorText(fail('NOT_FOR_SALE', '"gallery" is a display-only item'), nameOf)
    expect(text).toMatch(/^gallery is no longer available\./)
    expect(orderErrorText(fail('VARIANT_NOT_FOUND'), nameOf)).toMatch(/^A piece in your bag is no longer available/)
  })

  it('explains a lost connection without fear of paying twice', () => {
    expect(orderErrorText(fail('NETWORK_ERROR'), nameOf)).toBe(ORDER_TEXT.connection)
    expect(ORDER_TEXT.connection).toContain('won’t be charged twice')
  })

  it('covers a closed shop, too many tries and anything else', () => {
    expect(orderErrorText(fail('STOREFRONT_OFFLINE'), nameOf)).toBe(ORDER_TEXT.closed)
    expect(orderErrorText(fail('RATE_LIMITED'), nameOf)).toBe(ORDER_TEXT.tooMany)
    expect(orderErrorText(fail('UNKNOWN'), nameOf)).toBe(ORDER_TEXT.other)
    expect(orderErrorText(new Error('boom'), nameOf)).toBe(ORDER_TEXT.other)
  })

  it('knows which errors are about a piece in the bag', () => {
    expect(isPieceError(fail('OUT_OF_STOCK'))).toBe(true)
    expect(isPieceError(fail('RATE_LIMITED'))).toBe(false)
  })
})
