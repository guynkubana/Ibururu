import type { Policy } from '../types/policy'

/*
  POLICIES (the #policies page: terms of sale, shipping, returns, privacy)
  draft: true shows a "draft" banner and highlights the values listed in `confirm`,
  so nothing unconfirmed slips through. Set it to false once you have checked every
  sentence and a lawyer has read it. The numbers are PLACEHOLDERS, not legal advice.
*/
export const policy: Policy = {
  draft: true,
  updated: '21 December 2026',
  legalName: '', // e.g. "IBURURU Ltd, TIN 000000000". Leave "" until you have it.
  email: 'ibururukgl@gmail.com',
  phone: '+250 786 214 800',
  instagram: '@1bururu',
  deliveryDays: '2 to 5 working days',
  returnDays: '7',
  refundDays: '7',
  faultyDays: '7',
  confirm: ['deliveryDays', 'returnDays', 'refundDays', 'faultyDays'],
}
