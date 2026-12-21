import { useCallback, useEffect, useMemo, useState } from 'react'
import { stockOf, variantIdOf } from '../api/mappers'
import { storageKeys } from '../config/site'
import type { StoreProduct } from '../types/api'
import type { CartLine } from '../types/cart'

/** A saved line that looks right (whether it can still be ordered is checked once the products load). */
function isLineShape(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Partial<CartLine>
  return (
    typeof line.productId === 'string' &&
    (typeof line.variantId === 'string' || line.variantId === null) &&
    typeof line.size === 'string' &&
    typeof line.color === 'string' &&
    Number.isInteger(line.quantity) &&
    (line.quantity ?? 0) > 0
  )
}

function loadLines(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKeys.bag) || '[]')
    return Array.isArray(saved) ? saved.filter(isLineShape) : []
  } catch {
    return []
  }
}

/**
 * Lines that can still be ordered, with quantities cut down to the stock. A line
 * goes when its piece was removed, made a draft or gallery piece, sold out, or its
 * combination changed in Mugikari.
 */
function checkLines(lines: CartLine[], byId: Map<string, StoreProduct>): CartLine[] {
  return lines.flatMap((line) => {
    const product = byId.get(line.productId)
    if (!product || variantIdOf(product, line.size, line.color) !== line.variantId) return []
    const stock = stockOf(product, line.size, line.color)
    if (stock <= 0) return []
    return [line.quantity > stock ? { ...line, quantity: stock } : line]
  })
}

/** A bag line with its piece and prices worked out. */
export interface CartItem extends CartLine {
  product: StoreProduct
  /** how many of this size and colour Mugikari has */
  stock: number
  lineTotal: number
  /** colour of the little swatch in the bag ("" = default stone) */
  swatch: string
}

/** added; already as many in the bag as in stock; or can't be ordered at all */
export type AddResult = 'added' | 'limit' | 'unavailable'

/**
 * The bag: pieces in a colour and size with quantities, remembered in this browser.
 * `ready` = the products have loaded from Mugikari; until then the saved lines
 * are kept as they are (nothing is thrown away because of a slow connection).
 */
export function useCart(products: readonly StoreProduct[], ready: boolean) {
  const [lines, setLines] = useState(loadLines)
  const byId = useMemo(() => new Map(products.map((product) => [product.id, product])), [products])

  // each time fresh products arrive, drop the lines that can no longer be ordered
  const [checkedFor, setCheckedFor] = useState<readonly StoreProduct[] | null>(null)
  if (ready && checkedFor !== products) {
    setCheckedFor(products)
    const checked = checkLines(lines, byId)
    if (checked.length !== lines.length || checked.some((line, i) => line !== lines[i])) setLines(checked)
  }

  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.bag, JSON.stringify(lines))
    } catch {
      /* storage blocked: the bag lasts for this visit only */
    }
  }, [lines])

  const add = useCallback(
    (product: StoreProduct, size: string, color: string): AddResult => {
      const variantId = variantIdOf(product, size, color)
      const stock = stockOf(product, size, color)
      if (variantId === undefined || stock <= 0) return 'unavailable'
      const index = lines.findIndex(
        (line) => line.productId === product.id && line.size === size && line.color === color,
      )
      if (index >= 0 && lines[index].quantity >= stock) return 'limit'
      setLines(
        index < 0
          ? [...lines, { productId: product.id, variantId, size, color, quantity: 1 }]
          : lines.map((line, i) => (i === index ? { ...line, quantity: line.quantity + 1 } : line)),
      )
      return 'added'
    },
    [lines],
  )

  /** Change a line's quantity by +1 / -1 (never above the stock); at 0 the line goes. */
  const change = useCallback(
    (index: number, delta: number) => {
      setLines((current) =>
        current
          .map((line, i) => {
            if (i !== index) return line
            const product = byId.get(line.productId)
            const max = product ? stockOf(product, line.size, line.color) : line.quantity
            return { ...line, quantity: Math.min(line.quantity + delta, Math.max(max, line.quantity)) }
          })
          .filter((line) => line.quantity > 0),
      )
    },
    [byId],
  )

  const remove = useCallback((index: number) => {
    setLines((current) => current.filter((_, i) => i !== index))
  }, [])

  /** Empty the bag (after an order). */
  const clear = useCallback(() => setLines([]), [])

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((line) => {
        const product = byId.get(line.productId)
        if (!product) return []
        const swatch = product.colors.find((c) => c.name === line.color)?.hex ?? ''
        const stock = stockOf(product, line.size, line.color)
        return [{ ...line, product, swatch, stock, lineTotal: product.price * line.quantity }]
      }),
    [lines, byId],
  )

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)

  return { items, count, subtotal, add, change, remove, clear }
}
