/** A colour a piece comes in: shown as a swatch and a dot on the card. */
export interface ProductColor {
  name: string
  /** CSS colour, e.g. "#F4F4F2" */
  hex: string
}

/** One piece in the shop. Add or remove pieces in src/data/products.ts. */
export interface Product {
  /** Unique, never reused. Saved in customers' bags, so don't change it once live. */
  id: string
  name: string
  /** Price in Rwandan francs (whole number). */
  price: number
  /** The hour printed on the card, e.g. "05:40". */
  hour: string
  /** Kind of piece, e.g. "tee", "hoodie". */
  type: string
  /** How far the sun has sunk on the card: 0 = fully up, 130 = set. */
  sunk: number
  description: string
  /** Sizes to choose from. Empty = one size. */
  sizes: readonly string[]
  /** Colours to choose from. Empty = none. */
  colors: readonly ProductColor[]
  soldOut?: boolean
  /** Picture paths in /public (the first is the card cover). Empty or missing = sample sun frames. */
  images?: readonly string[]
}
