import type { PayMethod } from '../types/cart'

/* Ways to pay at checkout. Keep only the methods switched on in your Xentripay account. */
export const payMethods: readonly PayMethod[] = [
  { id: 'momo', title: 'Mobile money', note: 'Pay from your mobile money wallet' },
  { id: 'card', title: 'Card', note: 'Pay with a bank card' },
]
