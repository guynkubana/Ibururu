import { useCallback, useEffect, useState } from 'react'
import { storageKeys } from '../config/site'
import type { PlacedOrder } from '../types/order'

/** A saved order that looks right (anything else is ignored). */
function isPlacedOrder(value: unknown): value is PlacedOrder {
  if (typeof value !== 'object' || value === null) return false
  const order = value as Partial<PlacedOrder>
  return (
    typeof order.id === 'string' &&
    typeof order.orderNumber === 'number' &&
    typeof order.total === 'number' &&
    typeof order.placedAt === 'string' &&
    (typeof order.paidAt === 'string' || order.paidAt === null) &&
    typeof order.customer === 'object' &&
    order.customer !== null &&
    Array.isArray(order.items) &&
    typeof order.paymentInstructions === 'string'
  )
}

function load(): PlacedOrder | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKeys.lastOrder) || 'null')
    return isPlacedOrder(saved) ? saved : null
  } catch {
    return null
  }
}

/** The latest order placed in this browser, kept for the confirmation and receipt. */
export function useLastOrder() {
  const [order, setOrder] = useState(load)

  useEffect(() => {
    try {
      if (order) localStorage.setItem(storageKeys.lastOrder, JSON.stringify(order))
    } catch {
      /* storage blocked: the order shows for this visit only */
    }
  }, [order])

  /** A new order replaces the previous one. */
  const save = useCallback((next: PlacedOrder) => setOrder(next), [])

  /** "payment done": the buyer says they have paid (the owner still checks). */
  const markPaid = useCallback(() => {
    setOrder((current) => (current && !current.paidAt ? { ...current, paidAt: new Date().toISOString() } : current))
  }, [])

  return { order, save, markPaid }
}
