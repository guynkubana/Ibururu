/*
  CARD LOOKS FOR MUGIKARI PRODUCTS
  Mugikari holds the name, price, pictures, sizes and stock. The things only this
  website has live here: the hour on the card, how far its sun has sunk, the
  kind of piece, and the colour of each swatch.

  To style a product: add a line to `productLooks` under its exact Mugikari name
  (capitals don't matter). Products not listed take the next look in `defaultLooks`.
*/

export interface ProductLook {
  /** the hour printed on the card, e.g. "05:40" */
  hour: string
  /** how far the sun has sunk on the card: 0 = fully up, 130 = set */
  sunk: number
  /** kind of piece, e.g. "tee" */
  type: string
}

/** Looks for named products (key = Mugikari product name, any capitals). */
export const productLooks: Record<string, ProductLook> = {
  'dawn tee': { hour: '05:40', sunk: 85, type: 'tee' },
  'blue hour hoodie': { hour: '06:30', sunk: 62, type: 'hoodie' },
  'horizon cap': { hour: '08:15', sunk: 40, type: 'cap' },
  'kigali tote': { hour: '12:00', sunk: 0, type: 'tote' },
  'twilight print': { hour: '17:50', sunk: 22, type: 'print, a3' },
  'last light tee': { hour: '18:20', sunk: 130, type: 'tee' },
}

/** Used in turn, in shop order, for products not listed above. */
export const defaultLooks: readonly ProductLook[] = [
  { hour: '05:40', sunk: 85, type: '' },
  { hour: '06:30', sunk: 62, type: '' },
  { hour: '08:15', sunk: 40, type: '' },
  { hour: '12:00', sunk: 0, type: '' },
  { hour: '17:50', sunk: 22, type: '' },
  { hour: '18:20', sunk: 110, type: '' },
]

/** Swatch colour for each colour name used in Mugikari options (any capitals). */
export const colorSwatches: Record<string, string> = {
  'first light': '#F4F4F2',
  'morning mist': '#D3D6DB',
  'nautical dawn': '#2B3E50',
  'blue hour': '#8DA2BC',
  nuit: '#1B2A41',
  'saffron ray': '#E1AF74',
  stone: '#D6D0C4',
  aube: '#F5F1EA',
  'absolute dusk': '#12131C',
  'vesper violet': '#4A3B4E',
  black: '#111111',
  white: '#F4F4F2',
}

/** Swatch for a colour name missing above. */
export const FALLBACK_SWATCH = '#B8B2A7'

/**
 * Option values that are sizes, in the order they are shown. Anything else in a
 * Mugikari option is treated as a colour. Number sizes (38, 42.5) are sizes too.
 */
export const sizeOrder: readonly string[] = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', 'XXXL', '3XL', '4XL', 'ONE SIZE']
