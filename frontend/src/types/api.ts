import type { Product } from './product'

/*
  What Mugikari sends and accepts (https://api.mugikari.xyz/api/public).
  Prices are whole Rwandan francs.
*/

/** active = for sale; gallery = shown, not for sale. Drafts never arrive. */
export type ProductStatus = 'active' | 'gallery'

export interface ApiImage {
  id: string
  url: string
  /** 0 = the cover */
  position: number
}

/** One combination of options, e.g. "Black / M": values in the order the manager added the options. */
export interface ApiVariant {
  id: string
  name: string
  /** null = the product's price */
  priceOverride: number | null
  /** stock the website sees; it can lag behind orders still waiting for confirmation */
  inventoryCount: number
}

export interface ApiProduct {
  id: string
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  /** for products with options this total is unreliable: count the variants instead */
  inventoryCount: number
  status: ProductStatus
  productType: string | null
  category: string
  materials: string | null
  careInstructions: string | null
  sizeChart: string | null
  images: ApiImage[]
  variants: ApiVariant[]
}

export interface ApiStore {
  storeName: string
  defaultShippingFee: number
  /** plain text with line breaks; may hold {total} and {order} for the website to fill in */
  paymentInstructions: string | null
  theme: string
  customCss: string | null
  isPremium: boolean
  /** only about the Mugikari-hosted storefront */
  isStorefrontActive: boolean
  /** Settings > Coming Soon Mode: true = our holding page shows, false = the site is open */
  comingSoon: boolean
}

export interface ApiOrderItem {
  productId: string
  /** null when the product has no options */
  variantId: string | null
  quantity: number
}

export interface ApiOrderRequest {
  /** one per checkout attempt, reused on retries so the order is never made twice */
  idempotencyKey: string
  customer: {
    name: string
    email: string
    phone: string
    address: string
  }
  items: ApiOrderItem[]
  discountCode?: string
  deliveryNotes?: string
}

export interface ApiOrder {
  id: string
  orderNumber: number
  status: string
  subtotal: number
  shippingFee: number
  total: number
}

/** Error codes from Mugikari, plus the ones the website adds for failed requests. */
export type ApiErrorCode =
  | 'OUT_OF_STOCK'
  | 'NOT_FOR_SALE'
  | 'VALIDATION_ERROR'
  | 'PRODUCT_NOT_FOUND'
  | 'VARIANT_NOT_FOUND'
  | 'STOREFRONT_OFFLINE'
  | 'STORE_NOT_FOUND'
  | 'SELLER_NOT_FOUND'
  | 'RATE_LIMITED'
  | 'INVALID_API_KEY'
  | 'INVALID_DISCOUNT'
  | 'DISCOUNT_EXPIRED'
  | 'DISCOUNT_NOT_STARTED'
  | 'DISCOUNT_EXHAUSTED'
  | 'MINIMUM_NOT_MET'
  /** no answer: offline, blocked or timed out */
  | 'NETWORK_ERROR'
  /** an answer the website could not read */
  | 'BAD_RESPONSE'
  /** any other failure */
  | 'UNKNOWN'

/** One combination as the shop uses it. */
export interface StoreVariant {
  id: string
  /** "" when the product has no size option */
  size: string
  /** "" when the product has no other option */
  color: string
  stock: number
}

/** A Mugikari product, ready for the shop: the card looks come from data/productLooks.ts. */
export interface StoreProduct extends Product {
  /** false for gallery products: no price, no sizes, no add to bag */
  forSale: boolean
  /** pieces left: the combinations added up, or the product's own count when it has no options */
  stock: number
  /** empty when the product has no options */
  variants: readonly StoreVariant[]
}
