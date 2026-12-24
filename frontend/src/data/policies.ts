import type { Policy } from '../types/policy'

/*
  POLICIES (the #policies page: terms of sale, shipping, returns, privacy)
  The wording is in components/sections/Policies.tsx. It is not legal advice: have a
  Rwandan lawyer read it, and ask them about registering with the NCSA and about
  storing customer data outside Rwanda (Law No. 058/2021).
*/
export const policy: Policy = {
  updated: '21 December 2026',
  legalName: '', // e.g. "IBURURU Ltd, TIN 000000000". Leave "" until you have it: the page then leaves it out.
  email: 'ibururukgl@gmail.com',
  phone: '+250 786 214 800',
  instagram: '@ibururukgl',
  deliveryDays: '2 to 5 working days',
  returnDays: '7',
  refundDays: '7',
  faultyDays: '7',
}
