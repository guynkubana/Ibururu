/** One line of a placed order, as shown on the confirmation and the receipt. */
export interface PlacedOrderItem {
  name: string
  /** "White · L"; "" when the piece has no options */
  details: string
  quantity: number
  lineTotal: number
}

/** The latest order placed in this browser: Mugikari's answer plus what the buyer sent. */
export interface PlacedOrder {
  id: string
  orderNumber: number
  subtotal: number
  shippingFee: number
  total: number
  /** ISO dates */
  placedAt: string
  /** when the buyer pressed "payment done"; null until then */
  paidAt: string | null
  customer: {
    name: string
    email: string
    phone: string
    address: string
  }
  notes: string
  items: PlacedOrderItem[]
  /** the owner's payment instructions with {total} and {order} filled in; "" when none are set */
  paymentInstructions: string
}
