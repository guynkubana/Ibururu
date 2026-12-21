import { colorSwatches, defaultLooks, FALLBACK_SWATCH, productLooks, sizeOrder } from '../data/productLooks'
import type { ProductColor } from '../types/product'
import type { ApiProduct, StoreProduct, StoreVariant } from '../types/api'

/*
  Turning Mugikari data into what the shop shows.
*/

/** Mugikari joins option values with this, e.g. "Black / M". */
const OPTION_SEPARATOR = ' / '
/** number sizes, e.g. 38 or 42.5 */
const NUMBER_SIZE = /^\d{1,3}(\.5)?$/
const SIZE_RANKS = new Map(sizeOrder.map((size, rank) => [size.toUpperCase(), rank]))

const normalize = (value: string) => value.trim().replace(/\s+/g, ' ')

function sizeRank(value: string): number | undefined {
  const upper = normalize(value).toUpperCase()
  if (SIZE_RANKS.has(upper)) return SIZE_RANKS.get(upper)
  if (NUMBER_SIZE.test(upper)) return SIZE_RANKS.size + Number(upper)
  return undefined
}

export const isSize = (value: string) => sizeRank(value) !== undefined

/**
 * "Black / M" or "M / Black" -> { size: "M", color: "Black" }.
 * Mugikari sends the values in whatever order the manager added the options, so
 * sizes are found by their value. Other values are joined as the colour.
 */
export function splitVariantName(name: string): { size: string; color: string } {
  const parts = name.split(OPTION_SEPARATOR).map(normalize).filter(Boolean)
  const size = parts.find(isSize) ?? ''
  const color = parts.filter((part) => part !== size).join(OPTION_SEPARATOR)
  return { size, color }
}

function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => (sizeRank(a) ?? 0) - (sizeRank(b) ?? 0))
}

const unique = (values: string[]) => [...new Set(values.filter(Boolean))]

function swatchFor(name: string): ProductColor {
  return { name, hex: colorSwatches[name.toLowerCase()] ?? FALLBACK_SWATCH }
}

/** One Mugikari product as a shop product. `index` picks the default look. */
export function toStoreProduct(api: ApiProduct, index: number): StoreProduct {
  const look = productLooks[normalize(api.name).toLowerCase()] ?? defaultLooks[index % defaultLooks.length]
  const variants: StoreVariant[] = api.variants.map((v) => ({
    id: v.id,
    ...splitVariantName(v.name),
    stock: Math.max(0, v.inventoryCount),
  }))
  const forSale = api.status === 'active'
  // for products with options the product total is unreliable: count the combinations
  const stock =
    variants.length > 0 ? variants.reduce((sum, v) => sum + v.stock, 0) : Math.max(0, api.inventoryCount)

  return {
    id: api.id,
    name: api.name,
    price: api.price,
    hour: look.hour,
    type: look.type,
    sunk: look.sunk,
    description: api.description ?? '',
    sizes: sortSizes(unique(variants.map((v) => v.size))),
    colors: unique(variants.map((v) => v.color)).map(swatchFor),
    soldOut: forSale && stock === 0,
    images: [...api.images].sort((a, b) => a.position - b.position).map((image) => image.url),
    forSale,
    stock,
    variants,
  }
}

/** The shop's products: everything Mugikari lists except the store key product. */
export function toStoreProducts(list: readonly ApiProduct[], storeKeyProductId: string): StoreProduct[] {
  return list.filter((p) => p.id !== storeKeyProductId).map(toStoreProduct)
}

/** True when the store key product is listed, i.e. the owner has opened the site. */
export function isStoreOpen(list: readonly ApiProduct[], storeKeyProductId: string): boolean {
  return storeKeyProductId !== '' && list.some((p) => p.id === storeKeyProductId)
}

/** The combination for a size and colour, if the product has it. */
export function findVariant(product: StoreProduct, size: string, color: string): StoreVariant | undefined {
  return product.variants.find((v) => v.size === size && v.color === color)
}

/**
 * How many of this size and colour can be ordered ("" = the product has no such
 * option). 0 for gallery products and missing combinations.
 */
export function stockOf(product: StoreProduct, size: string, color: string): number {
  if (!product.forSale) return 0
  if (product.variants.length === 0) return product.stock
  return findVariant(product, size, color)?.stock ?? 0
}

/** The combination id to send with an order: null when the product has no options. */
export function variantIdOf(product: StoreProduct, size: string, color: string): string | null | undefined {
  if (product.variants.length === 0) return null
  return findVariant(product, size, color)?.id
}

/** False when every size of this colour is gone (or the product is not for sale). */
export function colorAvailable(product: StoreProduct, color: string): boolean {
  return product.forSale && product.variants.some((v) => v.color === color && v.stock > 0)
}

/**
 * Fills the owner's payment instructions: {total} becomes the amount to pay
 * (digits only, so it works inside a USSD code) and {order} the order number.
 */
export function fillPaymentInstructions(text: string, values: { total: number; order: number }): string {
  return text
    .replace(/\{\s*total\s*\}/gi, String(Math.round(values.total)))
    .replace(/\{\s*order\s*\}/gi, String(values.order))
}
