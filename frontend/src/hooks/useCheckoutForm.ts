import { useCallback, useEffect, useState } from 'react'
import { storageKeys } from '../config/site'

/** The typed fields of the checkout form. */
export interface CheckoutFields {
  name: string
  email: string
  phone: string
  district: string
  sector: string
  address: string
  notes: string
  /** optional: the MoMo number paying, when it isn't the phone above */
  payerPhone: string
}

export type FieldName = keyof CheckoutFields

export interface CheckoutForm extends CheckoutFields {
  /** "Email me about new drops" */
  marketing: boolean
}

export const COUNTRY_CODE = '+250'

/** Fields checked on submit, in the order they appear (the first wrong one gets focus). */
const CHECKED_FIELDS: readonly FieldName[] = ['name', 'email', 'phone', 'district', 'sector', 'address', 'payerPhone']

const TEXT_FIELDS: readonly FieldName[] = [...CHECKED_FIELDS, 'notes']

const EMPTY: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  district: '',
  sector: '',
  address: '',
  notes: '',
  payerPhone: '',
  marketing: false,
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
}

/** "078 123 4567", "+250781234567" or "781234567" -> "781234567"; "" when it isn't a Rwandan mobile number. */
export function normalizePhone(value: string): string {
  let digits = value.replace(/\D/g, '')
  const code = COUNTRY_CODE.replace(/\D/g, '')
  if (digits.startsWith(code)) digits = digits.slice(code.length)
  if (digits.startsWith('0')) digits = digits.slice(1)
  return LOCAL_MOBILE_PATTERN.test(digits) ? digits : ''
}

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
    case 'payerPhone':
      return !value.trim() || normalizePhone(value) ? '' : MESSAGES.phone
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

  /** "Email me about new drops" */
  const setMarketing = useCallback((marketing: boolean) => {
    setForm((current) => ({ ...current, marketing }))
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

  return { form, errors, setField, blurField, setMarketing, validate }
}
