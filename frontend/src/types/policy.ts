/** Values shown on the policies page (terms, shipping, returns, privacy). */
export interface Policy {
  /** true = show a "draft" banner and highlight the values listed in `confirm`. */
  draft: boolean
  updated: string
  /** Registered business name and tax number. "" until you have it. */
  legalName: string
  email: string
  phone: string
  instagram: string
  deliveryDays: string
  /** Days after delivery a customer can return an item. */
  returnDays: string
  /** Days to refund after the return arrives. */
  refundDays: string
  /** Days after delivery to report a faulty or wrong item. */
  faultyDays: string
  /** Keys of values still to be confirmed (highlighted while draft is true). */
  confirm: readonly PolicyValueKey[]
}

export type PolicyValueKey = Exclude<keyof Policy, 'draft' | 'confirm'>
