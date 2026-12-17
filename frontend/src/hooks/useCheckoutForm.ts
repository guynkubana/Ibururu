import { useCallback, useEffect, useState } from 'react'
import { storageKeys } from '../config/site'
import { payMethods } from '../data/payMethods'

/** The typed fields of the checkout form. */
export interface CheckoutFields {
  name: string
  email: string
  phone: string
  district: string
  sector: string
  address: string
  notes: string
  /** mobile money number, when paying with a different number */
  momoNumber: string
}

export type FieldName = keyof CheckoutFields

export interface CheckoutForm extends CheckoutFields {
  /** "Email me about new drops" */
  marketing: boolean
  /** "Pay with the number above" */
  samePhone: boolean
  /** id from data/payMethods.ts */
  payMethod: string
}

export const COUNTRY_CODE = '+250'
/** ids in data/payMethods.ts that change the form */
const MOMO_METHOD = 'momo'
const CARD_METHOD = 'card'

/** Fields checked on submit, in the order they appear (the first wrong one gets focus). */
const CHECKED_FIELDS: readonly FieldName[] = ['name', 'email', 'phone', 'district', 'sector', 'address', 'momoNumber']

const TEXT_FIELDS: readonly FieldName[] = ['name', 'email', 'phone', 'district', 'sector', 'address', 'notes', 'momoNumber']

const EMPTY: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  district: '',
  sector: '',
  address: '',
  notes: '',
  momoNumber: '',
  marketing: false,
  samePhone: true,
  payMethod: payMethods[0]?.id ?? '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** a Rwandan mobile number without the country code: 7 and eight digits */
const LOCAL_MOBILE_PATTERN = /^7\d{8}$/
const MIN_NAME = 2
const MIN_ADDRESS = 3

const MESSAGES = {
  name: 'Enter your full name.',
  email: 'Enter a valid email address.',
  phone: 'Enter a Rwandan mobile number, for example 078 123 4567.',
  district: 'Choose your district.',
  sector: 'Enter your sector.',
  address: 'Enter a street, house number or landmark.',
  momoNumber: 'Enter the mobile money number to pay with.',
}

/** "078 123 4567", "+250781234567" or "781234567" -> "781234567"; "" when it isn't a Rwandan mobile number. */
export function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, '')
  const code = COUNTRY_CODE.replace(/\D/g, '')
  if (digits.startsWith(code)) digits = digits.slice(code.length)
  if (digits.startsWith('0')) digits = digits.slice(1)
  return LOCAL_MOBILE_PATTERN.test(digits) ? digits : ''
}

export const paysByMobileMoney = (form: CheckoutForm) => form.payMethod === MOMO_METHOD
export const paysByCard = (form: CheckoutForm) => form.payMethod === CARD_METHOD

/** The error message for one field ("" = fine). */
function errorFor(field: FieldName, form: CheckoutForm): string {
  const value = form[field]
  switch (field) {
    case 'name':
      return value.trim().length >= MIN_NAME ? '' : MESSAGES.name
    case 'email':
      return EMAIL_PATTERN.test(value.trim()) ? '' : MESSAGES.email
    case 'phone':
      return normalizePhone(value) ? '' : MESSAGES.phone
    case 'district':
      return value ? '' : MESSAGES.district
    case 'sector':
      return value.trim() ? '' : MESSAGES.sector
    case 'address':
      return value.trim().length >= MIN_ADDRESS ? '' : MESSAGES.address
    case 'momoNumber':
      return paysByMobileMoney(form) && !form.samePhone && !normalizePhone(value) ? MESSAGES.momoNumber : ''
    default:
      return ''
  }
}

function load(): CheckoutForm {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKeys.checkoutForm) || '{}') as Partial<CheckoutForm>
    const form = { ...EMPTY }
    for (const field of TEXT_FIELDS) if (typeof saved[field] === 'string') form[field] = saved[field]
    form.marketing = saved.marketing === true
    form.samePhone = saved.samePhone !== false
    if (payMethods.some((m) => m.id === saved.payMethod)) form.payMethod = saved.payMethod as string
    return form
  } catch {
    return { ...EMPTY }
  }
}

/** The checkout form: values remembered in this browser, and checked field by field. */
export function useCheckoutForm() {
  const [form, setForm] = useState(load)
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})

  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.checkoutForm, JSON.stringify(form))
    } catch {
      /* storage blocked: the form is not remembered */
    }
  }, [form])

  /** Typing: a field already marked wrong is re-checked as you type. */
  const setField = useCallback(
    (field: FieldName, value: string) => {
      const next = { ...form, [field]: value }
      setForm(next)
      if (errors[field]) setErrors((e) => ({ ...e, [field]: errorFor(field, next) }))
    },
    [form, errors],
  )

  /** Leaving a field with something in it checks it. */
  const blurField = useCallback(
    (field: FieldName) => {
      if (form[field]) setErrors((e) => ({ ...e, [field]: errorFor(field, form) }))
    },
    [form],
  )

  /** Changing how to pay clears the mobile money number's error. */
  const setOption = useCallback((patch: Partial<Pick<CheckoutForm, 'marketing' | 'samePhone' | 'payMethod'>>) => {
    setForm((current) => ({ ...current, ...patch }))
    if ('samePhone' in patch || 'payMethod' in patch) setErrors((e) => ({ ...e, momoNumber: '' }))
  }, [])

  /** Checks every field; returns the first wrong one, or null when all is well. */
  const validate = useCallback((): FieldName | null => {
    const next: Partial<Record<FieldName, string>> = {}
    let first: FieldName | null = null
    for (const field of CHECKED_FIELDS) {
      next[field] = errorFor(field, form)
      if (next[field] && !first) first = field
    }
    setErrors(next)
    return first
  }, [form])

  return { form, errors, setField, blurField, setOption, validate }
}
