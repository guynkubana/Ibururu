/** One line in the bag: a piece in one colour and size, with a quantity. */
export interface CartLine {
  productId: string
  /** the Mugikari combination (e.g. "Black / M"); null when the piece has no options */
  variantId: string | null
  /** "" when the piece has no sizes. */
  size: string
  /** Colour name, "" when the piece has no colours. */
  color: string
  quantity: number
}

/** A way to pay at checkout. */
export interface PayMethod {
  id: string
  title: string
  note: string
}

/** A province and its districts, for the delivery address. */
export interface Province {
  name: string
  districts: readonly string[]
}
