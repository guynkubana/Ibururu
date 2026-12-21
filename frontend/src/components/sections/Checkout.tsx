import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { checkout, storageKeys } from '../../config/site'
import { provinces } from '../../data/districts'
import { policyLinks } from '../../data/navigation'
import { payMethods } from '../../data/payMethods'
import type { CartItem } from '../../hooks/useCart'
import {
  COUNTRY_CODE,
  normalizePhone,
  paysByCard,
  paysByMobileMoney,
  useCheckoutForm,
  type CheckoutForm,
  type FieldName,
} from '../../hooks/useCheckoutForm'
import { PAGE_HREFS } from '../../hooks/useHashRoute'
import { formatRwf } from '../../utils/format'
import { Button, ButtonLink } from '../ui/Button'
import { OrderSummary } from '../ui/OrderSummary'
import styles from './Checkout.module.css'

const TEXT = {
  page: 'Checkout',
  title: 'checkout',
  continueShopping: 'continue shopping',
  previewBanner: 'Preview: payments are not connected yet, so no order will be placed.',
  empty: 'Your cart is empty.',
  backToShop: 'back to the shop',
  contact: 'Contact',
  delivery: 'Delivery',
  payment: 'Payment',
  name: 'Full name',
  email: 'Email',
  phone: 'Phone number',
  phonePlaceholder: '78x xxx xxx',
  marketing: 'Email me about new drops',
  district: 'District',
  chooseDistrict: 'Choose a district',
  sector: 'Sector',
  address: 'Street, house number or landmark',
  notes: 'Delivery notes (optional)',
  flatRate: 'Flat rate delivery',
  anywhere: 'Anywhere in Rwanda',
  samePhone: 'Pay with the number above',
  momoNumber: 'Mobile money number',
  momoNote: 'You will approve the payment on your phone.',
  cardNote: 'You will enter your card details on the payment provider’s secure page, never on this site.',
  pay: 'pay',
  checkFields: 'Please check the highlighted fields.',
  starting: 'Starting your payment…',
  failed: 'We could not start the payment. Please try again, or contact us.',
  preview: (ref: string, total: string) =>
    `Preview only: payments are not connected yet, so nothing was charged and your order was not sent. Order ${ref}, total ${total}.`,
}

/** order references look like IBU-M4X2K9 */
const ORDER_PREFIX = 'IBU-'
const CURRENCY_CODE = 'RWF'
const DELIVERY_METHOD = 'flat rate'

const idOf = (field: FieldName) => `checkout-${field}`
const errorIdOf = (field: FieldName) => `checkout-${field}-error`

interface Totals {
  subtotal: number
  shipping: number
  total: number
}

/** The order sent to your payment server. The server must recalculate prices from its own list. */
function buildOrder(form: CheckoutForm, items: CartItem[], totals: Totals) {
  const momo = paysByMobileMoney(form) ? normalizePhone(form.samePhone ? form.phone : form.momoNumber) : ''
  return {
    ref: ORDER_PREFIX + Date.now().toString(36).toUpperCase(),
    created: new Date().toISOString(),
    currency: CURRENCY_CODE,
    items: items.map((item) => ({
      id: item.productId,
      name: item.product.name,
      color: item.color,
      size: item.size,
      qty: item.quantity,
      unit: item.product.price,
      line: item.lineTotal,
    })),
    ...totals,
    customer: {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: COUNTRY_CODE + normalizePhone(form.phone),
    },
    delivery: {
      method: DELIVERY_METHOD,
      district: form.district,
      sector: form.sector.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
    },
    payment: { method: form.payMethod, mobileMoneyNumber: momo ? COUNTRY_CODE + momo : '' },
    marketingOptIn: form.marketing,
  }
}

type Order = ReturnType<typeof buildOrder>

/** Only follow a payment link that is a secure web address. */
function safePaymentUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    return new URL(value).protocol === 'https:' ? value : null
  } catch {
    return null
  }
}

interface CheckoutProps {
  items: CartItem[]
  subtotal: number
  /** delivery fee from Mugikari, in RWF */
  shippingFee: number
  onEditCart: () => void
}

/** The checkout page: contact, delivery in Rwanda, payment choice, and the order summary. */
export function Checkout({ items, subtotal, shippingFee, onEditCart }: CheckoutProps) {
  const { form, errors, setField, blurField, setOption, validate } = useCheckoutForm()
  const [message, setMessage] = useState({ text: '', preview: false })
  const [busy, setBusy] = useState(false)
  const messageRef = useRef<HTMLDivElement>(null)

  const hasItems = items.length > 0
  const shipping = subtotal > 0 ? shippingFee : 0
  const totals: Totals = { subtotal, shipping, total: subtotal + shipping }
  const momo = paysByMobileMoney(form)

  /** props for a text field: value, typing, leaving, and its error */
  const field = (name: FieldName) => ({
    id: idOf(name),
    value: form[name],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setField(name, event.target.value),
    onBlur: () => blurField(name),
    'aria-invalid': errors[name] ? true : false,
    'aria-describedby': errorIdOf(name),
  })

  const error = (name: FieldName) => (
    <div className={styles.error} id={errorIdOf(name)}>
      {errors[name]}
    </div>
  )

  /** the one place that talks to the payment side: your server creates the Xentripay payment and returns {url} */
  const startPayment = async (order: Order) => {
    if (!checkout.paymentReady || !checkout.paymentEndpoint) {
      try {
        localStorage.setItem(storageKeys.orderDraft, JSON.stringify(order))
      } catch {
        /* storage blocked: the draft is not kept */
      }
      setMessage({ text: TEXT.preview(order.ref, formatRwf(order.total)), preview: true })
      messageRef.current?.focus()
      return
    }
    setBusy(true)
    setMessage({ text: TEXT.starting, preview: false })
    try {
      const response = await fetch(checkout.paymentEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      })
      if (!response.ok) throw new Error(String(response.status))
      const url = safePaymentUrl(((await response.json()) as { url?: unknown })?.url)
      if (!url) throw new Error('no payment url')
      window.location.assign(url)
    } catch {
      setBusy(false)
      setMessage({ text: TEXT.failed, preview: false })
    }
  }

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (busy || !hasItems) return
    const firstWrong = validate()
    if (firstWrong) {
      setMessage({ text: TEXT.checkFields, preview: false })
      document.getElementById(idOf(firstWrong))?.focus()
      return
    }
    setMessage({ text: '', preview: false })
    void startPayment(buildOrder(form, items, totals))
  }

  const [terms, shippingPolicy, returns, privacy] = policyLinks

  return (
    <section className={styles.page} id="checkout" aria-label={TEXT.page}>
      <div className={styles.wrap}>
        <div className={styles.head}>
          <span className="voice">{TEXT.title}</span>
          <a className={styles.back} href={PAGE_HREFS.shop}>
            {TEXT.continueShopping}
          </a>
        </div>

        {!checkout.paymentReady && <div className={styles.previewBanner}>{TEXT.previewBanner}</div>}

        {!hasItems ? (
          <div className={styles.empty}>
            <p>{TEXT.empty}</p>
            <ButtonLink href={PAGE_HREFS.shop}>{TEXT.backToShop}</ButtonLink>
          </div>
        ) : (
          <div className={styles.grid}>
            <form noValidate onSubmit={submit}>
              <fieldset className={styles.set}>
                <legend>
                  <span>1</span>
                  {TEXT.contact}
                </legend>
                <div className={styles.field}>
                  <label htmlFor={idOf('name')}>{TEXT.name}</label>
                  <input name="name" autoComplete="name" {...field('name')} />
                  {error('name')}
                </div>
                <div className={styles.field}>
                  <label htmlFor={idOf('email')}>{TEXT.email}</label>
                  <input name="email" type="email" inputMode="email" autoComplete="email" {...field('email')} />
                  {error('email')}
                </div>
                <div className={styles.field}>
                  <label htmlFor={idOf('phone')}>{TEXT.phone}</label>
                  <div className={styles.prefixed}>
                    <span className={styles.prefix}>{COUNTRY_CODE}</span>
                    <input
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder={TEXT.phonePlaceholder}
                      {...field('phone')}
                    />
                  </div>
                  {error('phone')}
                </div>
                <label className={styles.check}>
                  <input
                    type="checkbox"
                    checked={form.marketing}
                    onChange={(event) => setOption({ marketing: event.target.checked })}
                  />
                  <span>{TEXT.marketing}</span>
                </label>
              </fieldset>

              <fieldset className={styles.set}>
                <legend>
                  <span>2</span>
                  {TEXT.delivery}
                </legend>
                <div className={styles.field}>
                  <label htmlFor={idOf('district')}>{TEXT.district}</label>
                  <div className={styles.select}>
                    <select name="district" autoComplete="address-level2" {...field('district')}>
                      <option value="">{TEXT.chooseDistrict}</option>
                      {provinces.map((province) => (
                        <optgroup key={province.name} label={province.name}>
                          {province.districts.map((district) => (
                            <option key={district}>{district}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  {error('district')}
                </div>
                <div className={styles.field}>
                  <label htmlFor={idOf('sector')}>{TEXT.sector}</label>
                  <input name="sector" autoComplete="address-level3" {...field('sector')} />
                  {error('sector')}
                </div>
                <div className={styles.field}>
                  <label htmlFor={idOf('address')}>{TEXT.address}</label>
                  <input name="address" autoComplete="street-address" {...field('address')} />
                  {error('address')}
                </div>
                <div className={styles.field}>
                  <label htmlFor={idOf('notes')}>{TEXT.notes}</label>
                  <textarea
                    name="notes"
                    rows={2}
                    id={idOf('notes')}
                    value={form.notes}
                    onChange={(event) => setField('notes', event.target.value)}
                  />
                </div>
                <label className={styles.option}>
                  <input type="radio" name="ship" value="flat" defaultChecked />
                  <span className={styles.dot} />
                  <span className={styles.optionText}>
                    {TEXT.flatRate}
                    <small>{TEXT.anywhere}</small>
                  </span>
                  <span className={styles.optionPrice}>{formatRwf(shipping)}</span>
                </label>
              </fieldset>

              <fieldset className={styles.set}>
                <legend>
                  <span>3</span>
                  {TEXT.payment}
                </legend>
                <div>
                  {payMethods.map((method) => (
                    <label className={styles.option} key={method.id}>
                      <input
                        type="radio"
                        name="pay"
                        value={method.id}
                        checked={form.payMethod === method.id}
                        onChange={() => setOption({ payMethod: method.id })}
                      />
                      <span className={styles.dot} />
                      <span className={styles.optionText}>
                        {method.title}
                        <small>{method.note}</small>
                      </span>
                    </label>
                  ))}
                </div>
                {momo && (
                  <div>
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={form.samePhone}
                        onChange={(event) => setOption({ samePhone: event.target.checked })}
                      />
                      <span>{TEXT.samePhone}</span>
                    </label>
                    {!form.samePhone && (
                      <div className={styles.field}>
                        <label htmlFor={idOf('momoNumber')}>{TEXT.momoNumber}</label>
                        <div className={styles.prefixed}>
                          <span className={styles.prefix}>{COUNTRY_CODE}</span>
                          <input
                            type="tel"
                            inputMode="tel"
                            placeholder={TEXT.phonePlaceholder}
                            {...field('momoNumber')}
                          />
                        </div>
                        {error('momoNumber')}
                      </div>
                    )}
                    <p className={styles.note}>{TEXT.momoNote}</p>
                  </div>
                )}
                {paysByCard(form) && <p className={styles.note}>{TEXT.cardNote}</p>}
              </fieldset>

              <Button className={styles.pay} type="submit" aria-disabled={busy ? 'true' : 'false'}>
                <span>{hasItems ? `${TEXT.pay} ${formatRwf(totals.total)}` : TEXT.pay}</span>
              </Button>
              <p className={styles.legal}>
                By paying you agree to our <a href={terms.href}>terms of sale</a>,{' '}
                <a href={shippingPolicy.href}>shipping</a> and <a href={returns.href}>returns</a> policies.
                See our <a href={privacy.href}>privacy policy</a>.
              </p>
              <div
                ref={messageRef}
                className={message.preview ? `${styles.message} ${styles.previewMessage}` : styles.message}
                role="status"
                aria-live="polite"
                tabIndex={-1}
              >
                {message.text}
              </div>
            </form>

            <OrderSummary
              items={items}
              subtotal={totals.subtotal}
              shipping={totals.shipping}
              total={totals.total}
              onEditCart={onEditCart}
            />
          </div>
        )}
      </div>
    </section>
  )
}
