import { policy } from '../data/policies'
import type { ApiError } from './client'

/*
  What the buyer reads when Mugikari refuses an order.
*/

const CONTACT = `For more information, write to us on WhatsApp (${policy.phone}) or at ${policy.email}.`

/** The piece Mugikari names in OUT_OF_STOCK, e.g. 'Variant "White / S" is out of stock' -> "White / S". */
export function soldOutLabel(error: ApiError): string {
  return /"([^"]+)"/.exec(error.message)?.[1] ?? ''
}

/** "test tee, White / S has just sold out. …" (no name known = "A piece in your bag"). */
export function soldOutText(name: string): string {
  return `${name || 'A piece in your bag'} has just sold out. Remove it from your bag to continue. ${CONTACT}`
}
