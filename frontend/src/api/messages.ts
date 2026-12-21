import { policy } from '../data/policies'
import { ApiError } from './client'

/*
  What the buyer reads when Mugikari refuses an order.
*/

const CONTACT = `For more information, write to us on WhatsApp (${policy.phone}) or at ${policy.email}.`
const SOME_PIECE = 'A piece in your bag'

/**
 * The piece Mugikari names in its message, e.g. 'Variant "White / S" is out of stock' -> "White / S"
 * or '"gallery" is a display-only item…' -> "gallery".
 */
export function soldOutLabel(error: ApiError): string {
  return /"([^"]+)"/.exec(error.message)?.[1] ?? ''
}

/** "test tee, White / S has just sold out. …" (no name known = "A piece in your bag"). */
export function soldOutText(name: string): string {
  return `${name || SOME_PIECE} has just sold out. Remove it from your bag to continue. ${CONTACT}`
}

/** For pieces removed, made view-only, or whose option was deleted. */
export function unavailableText(name: string): string {
  return `${name || SOME_PIECE} is no longer available. Remove it from your bag to continue. ${CONTACT}`
}

export const ORDER_TEXT = {
  closed: `The shop isn’t taking orders right now. ${CONTACT}`,
  tooMany: 'Too many tries. Wait a minute and try again.',
  connection:
    'We couldn’t reach the shop. Your order may already have gone through. Try again: you won’t be charged twice.',
  details: `Some of your details were not accepted. Please check them and try again. ${CONTACT}`,
  other: `Something went wrong. Please try again. ${CONTACT}`,
}

/** Errors that mean a piece in the bag can no longer be ordered. */
const PIECE_ERRORS = new Set(['OUT_OF_STOCK', 'NOT_FOR_SALE', 'PRODUCT_NOT_FOUND', 'VARIANT_NOT_FOUND'])

export const isPieceError = (error: unknown) => error instanceof ApiError && PIECE_ERRORS.has(error.code)

/**
 * The message for a refused order. `nameOf` turns the label Mugikari gives
 * ("White / S", or a product name) into the piece's full name in the bag.
 */
export function orderErrorText(error: unknown, nameOf: (label: string) => string): string {
  if (!(error instanceof ApiError)) return ORDER_TEXT.other
  const name = () => nameOf(soldOutLabel(error))
  switch (error.code) {
    case 'OUT_OF_STOCK':
      return soldOutText(name())
    case 'NOT_FOR_SALE':
    case 'PRODUCT_NOT_FOUND':
    case 'VARIANT_NOT_FOUND':
      return unavailableText(name())
    case 'STOREFRONT_OFFLINE':
    case 'STORE_NOT_FOUND':
      return ORDER_TEXT.closed
    case 'RATE_LIMITED':
      return ORDER_TEXT.tooMany
    case 'NETWORK_ERROR':
      return ORDER_TEXT.connection
    case 'VALIDATION_ERROR':
      return ORDER_TEXT.details
    default:
      return ORDER_TEXT.other
  }
}
