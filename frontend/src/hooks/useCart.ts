import { useCallback, useEffect, useMemo, useState } from 'react'
import { storageKeys } from '../config/site'
import { products } from '../data/products'
import type { CartLine } from '../types/cart'
import type { Product } from '../types/product'

const productsById = new Map(products.map((product) => [product.id, product]))

/** Lines whose piece no longer exists, is sold out, or look broken are dropped. */
function isValidLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const line = value as Partial<CartLine>
  const product = typeof line.productId === 'string' ? productsById.get(line.productId) : undefined
  return (
    !!product &&
    !product.soldOut &&
    typeof line.size === 'string' &&
    typeof line.color === 'string' &&
    Number.isInteger(line.quantity) &&
    (line.quantity ?? 0) > 0
  )
}

function loadLines(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKeys.bag) || '[]')
    return Array.isArray(saved) ? saved.filter(isValidLine) : []
  } catch {
    return []
  }
}

/** A bag line with its piece and prices worked out. */
export interface CartItem extends CartLine {
  product: Product
  lineTotal: number
  /** colour of the little swatch in the bag ("" = default stone) */
  swatch: string
}

/** The bag: pieces in a colour and size with quantities, remembered in this browser. */
export function useCart() {
  const [lines, setLines] = useState(loadLines)

  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.bag, JSON.stringify(lines))
    } catch {
      /* storage blocked: the bag lasts for this visit only */
    }
  }, [lines])

  const add = useCallback((productId: string, size: string, color: string) => {
    setLines((current) => {
      const index = current.findIndex(
        (line) => line.productId === productId && line.size === size && line.color === color,
      )
      if (index < 0) return [...current, { productId, size, color, quantity: 1 }]
      return current.map((line, i) => (i === index ? { ...line, quantity: line.quantity + 1 } : line))
    })
  }, [])

  /** Change a line's quantity by +1 / -1; at 0 the line goes. */
  const change = useCallback((index: number, delta: number) => {
    setLines((current) =>
      current
        .map((line, i) => (i === index ? { ...line, quantity: line.quantity + delta } : line))
        .filter((line) => line.quantity > 0),
    )
  }, [])

  const remove = useCallback((index: number) => {
    setLines((current) => current.filter((_, i) => i !== index))
  }, [])

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((line) => {
        const product = productsById.get(line.productId)
        if (!product) return []
        const swatch = product.colors.find((c) => c.name === line.color)?.hex ?? ''
        return [{ ...line, product, swatch, lineTotal: product.price * line.quantity }]
      }),
    [lines],
  )

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)

  return { items, count, subtotal, add, change, remove }
}
