import { fillPaymentInstructions, splitVariantName } from '../api/mappers'
import { storageKeys } from '../config/site'
import type { CartItem } from '../hooks/useCart'
import { normalizePhone, type CheckoutForm } from '../hooks/useCheckoutForm'
import type { ApiOrder, ApiOrderRequest } from '../types/api'
import type { PlacedOrder } from '../types/order'

/*
  Turning the checkout form and bag into a Mugikari order, and back into what
  the confirmation and receipt show.
*/

const DETAIL_SEPARATOR = ' · '
const ADDRESS_SEPARATOR = ', '

/** "+250 78 123 4567" -> "0781234567", the way Mugikari's examples write it. */
export function phoneForOrder(phone: string): string {
  const digits = normalizePhone(phone)
  return digits ? `0${digits}` : phone.trim()
}

/** "KG 7 Ave, Kimihurura, Gasabo": street, sector, district. */
export function addressForOrder(form: Pick<CheckoutForm, 'address' | 'sector' | 'district'>): string {
  return [form.address, form.sector, form.district]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(ADDRESS_SEPARATOR)
}

/**
 * The notes the owner sees with the order. Mugikari has no field for a different
 * MoMo number, so it goes first, before the buyer's own notes.
 */
export function notesForOrder(form: Pick<CheckoutForm, 'notes' | 'phone' | 'payerPhone'>): string {
  const payer = phoneForOrder(form.payerPhone)
  const paying = payer && payer !== phoneForOrder(form.phone) ? `Paying from MoMo ${payer}.` : ''
  return [paying, form.notes.trim()].filter(Boolean).join(' ')
}

export type OrderBody = Omit<ApiOrderRequest, 'idempotencyKey'>

/** What gets sent, minus the key. */
export function buildOrderBody(form: CheckoutForm, items: readonly CartItem[]): OrderBody {
  const notes = notesForOrder(form)
  return {
    customer: {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: phoneForOrder(form.phone),
      address: addressForOrder(form),
    },
    items: items.map((item) => ({ productId: item.productId, variantId: item.variantId, quantity: item.quantity })),
    ...(notes ? { deliveryNotes: notes } : {}),
  }
}

/** One checkout attempt: its key, and the order it was made for. */
export interface Attempt {
  key: string
  body: string
}

/**
 * The key to send. Retrying the same order reuses the key, so Mugikari returns the
 * order already made instead of a second one. A changed bag or changed details
 * get a new key, so nobody gets an old order back.
 */
export function attemptFor(saved: Attempt | null, body: OrderBody, makeKey: () => string): Attempt {
  const text = JSON.stringify(body)
  return saved && saved.body === text ? saved : { key: makeKey(), body: text }
}

export function loadAttempt(): Attempt | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKeys.orderAttempt) || 'null') as Partial<Attempt> | null
    return saved && typeof saved.key === 'string' && typeof saved.body === 'string'
      ? { key: saved.key, body: saved.body }
      : null
  } catch {
    return null
  }
}

export function saveAttempt(attempt: Attempt) {
  try {
    sessionStorage.setItem(storageKeys.orderAttempt, JSON.stringify(attempt))
  } catch {
    /* storage blocked: a retry after a reload gets a new key */
  }
}

export function clearAttempt() {
  try {
    sessionStorage.removeItem(storageKeys.orderAttempt)
  } catch {
    /* nothing to clear */
  }
}

/** "White · L" */
const detailsOf = (item: Pick<CartItem, 'color' | 'size'>) => [item.color, item.size].filter(Boolean).join(DETAIL_SEPARATOR)

/**
 * The full name of the piece Mugikari names in an error: "White / S" ->
 * "test tee, White · S"; a product name stays as it is.
 */
export function pieceName(items: readonly CartItem[], label: string): string {
  if (!label) return ''
  const { size, color } = splitVariantName(label)
  const byOption = items.find((item) => item.variantId !== null && item.size === size && item.color === color)
  if (byOption) return `${byOption.product.name}, ${detailsOf(byOption)}`
  const byName = items.find((item) => item.product.name.toLowerCase() === label.toLowerCase())
  return byName ? byName.product.name : label
}

/** The order as the confirmation and receipt show it, with Mugikari's totals. */
export function toPlacedOrder(
  order: ApiOrder,
  body: OrderBody,
  items: readonly CartItem[],
  paymentInstructions: string | null,
  now: Date = new Date(),
): PlacedOrder {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    placedAt: now.toISOString(),
    paidAt: null,
    customer: { ...body.customer },
    notes: body.deliveryNotes ?? '',
    items: items.map((item) => ({
      name: item.product.name,
      details: detailsOf(item),
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
    paymentInstructions: paymentInstructions
      ? fillPaymentInstructions(paymentInstructions, { total: order.total, order: order.orderNumber })
      : '',
  }
}
