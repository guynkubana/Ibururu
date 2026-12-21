import { describe, expect, it } from 'vitest'
import { toStoreProduct } from '../api/mappers'
import type { CartItem } from '../hooks/useCart'
import type { CheckoutForm } from '../hooks/useCheckoutForm'
import type { ApiProduct } from '../types/api'
import {
  addressForOrder,
  attemptFor,
  buildOrderBody,
  notesForOrder,
  phoneForOrder,
  pieceName,
  toPlacedOrder,
} from './orderRequest'

const apiTee: ApiProduct = {
  id: 'tee',
  name: 'test tee',
  description: null,
  price: 3000,
  imageUrl: null,
  inventoryCount: 3,
  status: 'active',
  productType: null,
  category: 'Other',
  materials: null,
  careInstructions: null,
  sizeChart: null,
  images: [],
  variants: [
    { id: 'ws', name: 'White / S', priceOverride: null, inventoryCount: 1 },
    { id: 'wl', name: 'White / L', priceOverride: null, inventoryCount: 2 },
  ],
}
const tee = toStoreProduct(apiTee, 0)

const item = (size: string, variantId: string, quantity = 1): CartItem => ({
  productId: 'tee',
  variantId,
  size,
  color: 'White',
  quantity,
  product: tee,
  stock: 2,
  swatch: '#F4F4F2',
  lineTotal: 3000 * quantity,
})

const form: CheckoutForm = {
  name: '  Test Customer ',
  email: ' rwabunezam+order1@gmail.com ',
  phone: '+250 78 000 0000',
  district: 'Gasabo',
  sector: ' Kimihurura ',
  address: 'KG 7 Ave ',
  notes: ' ',
  payerPhone: '',
  marketing: true,
}

describe('the order sent to Mugikari', () => {
  it('writes the phone the 078 way, whatever was typed', () => {
    expect(phoneForOrder('+250 78 000 0000')).toBe('0780000000')
    expect(phoneForOrder('078 000 0000')).toBe('0780000000')
    expect(phoneForOrder('780000000')).toBe('0780000000')
  })

  it('joins street, sector and district', () => {
    expect(addressForOrder(form)).toBe('KG 7 Ave, Kimihurura, Gasabo')
  })

  it('puts a different MoMo number before the notes', () => {
    const paying = { ...form, payerPhone: '079 111 2222' }
    expect(notesForOrder(paying)).toBe('Paying from MoMo 0791112222.')
    expect(notesForOrder({ ...paying, notes: ' Leave at the gate ' })).toBe(
      'Paying from MoMo 0791112222. Leave at the gate',
    )
  })

  it('adds nothing when the MoMo number is empty or the same phone', () => {
    expect(notesForOrder(form)).toBe('')
    expect(notesForOrder({ ...form, payerPhone: '0780000000' })).toBe('')
  })

  it('sends trimmed details, each combination, and no empty notes', () => {
    const body = buildOrderBody(form, [item('L', 'wl', 2)])
    expect(body).toEqual({
      customer: {
        name: 'Test Customer',
        email: 'rwabunezam+order1@gmail.com',
        phone: '0780000000',
        address: 'KG 7 Ave, Kimihurura, Gasabo',
      },
      items: [{ productId: 'tee', variantId: 'wl', quantity: 2 }],
    })
  })

  it('sends delivery notes when there are some', () => {
    expect(buildOrderBody({ ...form, notes: ' gate ' }, [item('L', 'wl')]).deliveryNotes).toBe('gate')
  })
})

describe('the order key', () => {
  const makeKey = (() => {
    let n = 0
    return () => `key-${++n}`
  })()

  it('stays the same when the same order is tried again', () => {
    const body = buildOrderBody(form, [item('L', 'wl')])
    const first = attemptFor(null, body, makeKey)
    expect(attemptFor(first, buildOrderBody(form, [item('L', 'wl')]), makeKey).key).toBe(first.key)
  })

  it('is new when the bag or the details change', () => {
    const first = attemptFor(null, buildOrderBody(form, [item('L', 'wl')]), makeKey)
    expect(attemptFor(first, buildOrderBody(form, [item('L', 'wl', 2)]), makeKey).key).not.toBe(first.key)
    expect(attemptFor(first, buildOrderBody({ ...form, name: 'Someone' }, [item('L', 'wl')]), makeKey).key).not.toBe(
      first.key,
    )
  })
})

describe('naming the piece in an error', () => {
  const items = [item('S', 'ws'), item('L', 'wl')]

  it('turns a combination into the full piece name', () => {
    expect(pieceName(items, 'White / S')).toBe('test tee, White · S')
    expect(pieceName(items, 'S / White')).toBe('test tee, White · S')
  })

  it('keeps a product name, and passes unknown labels through', () => {
    expect(pieceName(items, 'TEST TEE')).toBe('test tee')
    expect(pieceName(items, 'gallery')).toBe('gallery')
    expect(pieceName(items, '')).toBe('')
  })
})

describe('the placed order', () => {
  const body = buildOrderBody(form, [item('L', 'wl')])
  const placed = toPlacedOrder(
    { id: 'o1', orderNumber: 318, status: 'payment_pending', subtotal: 3000, shippingFee: 3000, total: 6000 },
    body,
    [item('L', 'wl')],
    'mtn momo: *182*1*1*1234*{total}#\nreference {order}',
    new Date('2026-12-21T15:40:00Z'),
  )

  it('keeps Mugikari’s number and totals', () => {
    expect([placed.orderNumber, placed.subtotal, placed.shippingFee, placed.total]).toEqual([318, 3000, 3000, 6000])
  })

  it('fills in the payment instructions', () => {
    expect(placed.paymentInstructions).toBe('mtn momo: *182*1*1*1234*6000#\nreference 318')
  })

  it('lists each piece with its options, and starts unpaid', () => {
    expect(placed.items).toEqual([{ name: 'test tee', details: 'White · L', quantity: 1, lineTotal: 3000 }])
    expect(placed.paidAt).toBeNull()
    expect(placed.placedAt).toBe('2026-12-21T15:40:00.000Z')
  })

  it('has no instructions when the owner set none', () => {
    expect(toPlacedOrder({ ...{ id: 'o', orderNumber: 1, status: '', subtotal: 0, shippingFee: 0, total: 0 } }, body, [], null).paymentInstructions).toBe('')
  })
})
