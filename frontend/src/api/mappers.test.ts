import { describe, expect, it } from 'vitest'
import type { ApiProduct } from '../types/api'
import {
  colorAvailable,
  fillPaymentInstructions,
  findVariant,
  isSize,
  isStoreOpen,
  splitVariantName,
  stockOf,
  toStoreProduct,
  toStoreProducts,
  variantIdOf,
} from './mappers'

const KEY_ID = 'key-product'

/** Shaped like the real "test tee" from Mugikari. */
function tee(overrides: Partial<ApiProduct> = {}): ApiProduct {
  return {
    id: 'tee',
    name: 'test tee',
    description: 'first line, \nsecond line',
    price: 3000,
    imageUrl: 'https://img/1.jpg',
    inventoryCount: 8, // wrong on purpose, like the real API
    status: 'active',
    productType: 'Clothing & Apparel',
    category: 'Clothing & Apparel',
    materials: null,
    careInstructions: null,
    sizeChart: 's, m, l',
    images: [
      { id: 'b', url: 'https://img/2.jpg', position: 1 },
      { id: 'a', url: 'https://img/1.jpg', position: 0 },
    ],
    variants: [
      { id: 'bm', name: 'Black / M', priceOverride: null, inventoryCount: 0 },
      { id: 'bl', name: 'Black / L', priceOverride: null, inventoryCount: 1 },
      { id: 'wm', name: 'White / M', priceOverride: null, inventoryCount: 1 },
      { id: 'wl', name: 'White / L', priceOverride: null, inventoryCount: 2 },
      { id: 'ws', name: 'White / S', priceOverride: null, inventoryCount: 0 },
      { id: 'bs', name: 'Black / S', priceOverride: null, inventoryCount: 1 },
    ],
    ...overrides,
  }
}

const gallery = (): ApiProduct =>
  tee({ id: 'gallery', name: 'gallery', status: 'gallery', price: 0, inventoryCount: 0, variants: [], description: null })

const storeKey = (): ApiProduct => tee({ id: KEY_ID, name: 'store key', status: 'gallery', variants: [] })

describe('sizes and colours in variant names', () => {
  it('finds the size whatever order the options were added in', () => {
    expect(splitVariantName('Black / M')).toEqual({ size: 'M', color: 'Black' })
    expect(splitVariantName('M / Black')).toEqual({ size: 'M', color: 'Black' })
  })

  it('handles one option only', () => {
    expect(splitVariantName('XL')).toEqual({ size: 'XL', color: '' })
    expect(splitVariantName('Nuit')).toEqual({ size: '', color: 'Nuit' })
  })

  it('knows letter, number and one-size sizes, in any capitals', () => {
    for (const size of ['s', 'XXL', '2xl', '42', '38.5', 'One size']) expect(isSize(size)).toBe(true)
    for (const other of ['Black', 'Cotton', 'Saffron Ray']) expect(isSize(other)).toBe(false)
  })

  it('keeps extra options together as the colour', () => {
    expect(splitVariantName('Black / Cotton / M')).toEqual({ size: 'M', color: 'Black / Cotton' })
  })
})

describe('a product for sale', () => {
  const product = toStoreProduct(tee(), 0)

  it('sorts sizes S, M, L whatever order they arrive in', () => {
    expect(product.sizes).toEqual(['S', 'M', 'L'])
  })

  it('lists each colour once, with a swatch', () => {
    expect(product.colors).toEqual([
      { name: 'Black', hex: '#111111' },
      { name: 'White', hex: '#F4F4F2' },
    ])
  })

  it('keeps each combination and its stock', () => {
    expect(findVariant(product, 'M', 'Black')).toEqual({ id: 'bm', size: 'M', color: 'Black', stock: 0 })
    expect(findVariant(product, 'L', 'White')?.stock).toBe(2)
  })

  it('puts the pictures in order and keeps line breaks', () => {
    expect(product.images).toEqual(['https://img/1.jpg', 'https://img/2.jpg'])
    expect(product.description).toBe('first line, \nsecond line')
  })

  it('is for sale and not sold out', () => {
    expect(product.forSale).toBe(true)
    expect(product.soldOut).toBe(false)
  })

  it('is sold out when every combination is at 0, whatever the product total says', () => {
    const variants = tee().variants.map((v) => ({ ...v, inventoryCount: 0 }))
    expect(toStoreProduct(tee({ variants, inventoryCount: 8 }), 0).soldOut).toBe(true)
  })

  it('uses the product total when there are no options', () => {
    expect(toStoreProduct(tee({ variants: [], inventoryCount: 0 }), 0).soldOut).toBe(true)
    expect(toStoreProduct(tee({ variants: [], inventoryCount: 4 }), 0).soldOut).toBe(false)
  })

  it('gives an unknown colour the fallback swatch', () => {
    const variants = [{ id: 'x', name: 'Moss / M', priceOverride: null, inventoryCount: 1 }]
    expect(toStoreProduct(tee({ variants }), 0).colors[0].hex).toBe('#B8B2A7')
  })
})

describe('what can be ordered', () => {
  const product = toStoreProduct(tee(), 0)

  it('adds up the stock of every combination', () => {
    expect(product.stock).toBe(5)
  })

  it('gives the stock of a size in the chosen colour', () => {
    expect(stockOf(product, 'M', 'Black')).toBe(0)
    expect(stockOf(product, 'M', 'White')).toBe(1)
    expect(stockOf(product, 'S', 'White')).toBe(0)
    expect(stockOf(product, 'XL', 'White')).toBe(0)
  })

  it('finds the combination id, or null for products without options', () => {
    expect(variantIdOf(product, 'L', 'White')).toBe('wl')
    expect(variantIdOf(product, 'XL', 'White')).toBeUndefined()
    expect(variantIdOf(toStoreProduct(tee({ variants: [] }), 0), '', '')).toBeNull()
  })

  it('uses the product count when there are no options', () => {
    const single = toStoreProduct(tee({ variants: [], inventoryCount: 4 }), 0)
    expect(stockOf(single, '', '')).toBe(4)
  })

  it('knows when a whole colour is gone', () => {
    const variants = tee().variants.map((v) => (v.name.startsWith('Black') ? { ...v, inventoryCount: 0 } : v))
    const blackGone = toStoreProduct(tee({ variants }), 0)
    expect(colorAvailable(blackGone, 'Black')).toBe(false)
    expect(colorAvailable(blackGone, 'White')).toBe(true)
  })

  it('never lets a gallery product be ordered', () => {
    const view = toStoreProduct(tee({ status: 'gallery' }), 0)
    expect(stockOf(view, 'L', 'White')).toBe(0)
    expect(colorAvailable(view, 'White')).toBe(false)
  })
})

describe('card looks', () => {
  it('uses the named look when the product name matches', () => {
    const product = toStoreProduct(tee({ name: 'Dawn Tee' }), 3)
    expect([product.hour, product.sunk, product.type]).toEqual(['05:40', 85, 'tee'])
  })

  it('gives unnamed products the default looks in turn', () => {
    expect(toStoreProduct(tee(), 0).hour).toBe('05:40')
    expect(toStoreProduct(tee(), 1).hour).toBe('06:30')
    expect(toStoreProduct(tee(), 6).hour).toBe('05:40')
  })
})

describe('gallery products', () => {
  const product = toStoreProduct(gallery(), 1)

  it('are not for sale, and not shown as sold out', () => {
    expect(product.forSale).toBe(false)
    expect(product.soldOut).toBe(false)
  })

  it('have no sizes and an empty description when Mugikari has none', () => {
    expect(product.sizes).toEqual([])
    expect(product.description).toBe('')
  })
})

describe('the store key product', () => {
  it('is never shown in the shop', () => {
    const shop = toStoreProducts([tee(), storeKey(), gallery()], KEY_ID)
    expect(shop.map((p) => p.id)).toEqual(['tee', 'gallery'])
  })

  it('opens the store while it is listed', () => {
    expect(isStoreOpen([tee(), storeKey()], KEY_ID)).toBe(true)
    expect(isStoreOpen([tee()], KEY_ID)).toBe(false)
  })

  it('keeps the store closed when no key is set', () => {
    expect(isStoreOpen([tee(), storeKey()], '')).toBe(false)
  })
})

describe('payment instructions', () => {
  it('fills in the total and order number', () => {
    const text = 'mtn momo: *182*1*1*1234*{total}#\nreference: order {order}'
    expect(fillPaymentInstructions(text, { total: 6000, order: 317 })).toBe(
      'mtn momo: *182*1*1*1234*6000#\nreference: order 317',
    )
  })

  it('accepts spaces and capitals inside the braces', () => {
    expect(fillPaymentInstructions('{ TOTAL } / {Order}', { total: 6000, order: 9 })).toBe('6000 / 9')
  })

  it('leaves text without placeholders alone', () => {
    expect(fillPaymentInstructions('send to 078…', { total: 1, order: 1 })).toBe('send to 078…')
  })
})
