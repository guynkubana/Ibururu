import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { createOrder, subscribe } from '../../api/client'
import { isPieceError, orderErrorText } from '../../api/messages'
import { provinces } from '../../data/districts'
import { policyLinks } from '../../data/navigation'
import { maxLengths } from '../../config/site'
import type { CartItem } from '../../hooks/useCart'
import { COUNTRY_CODE, useCheckoutForm, type FieldName } from '../../hooks/useCheckoutForm'
import { PAGE_HREFS } from '../../hooks/useHashRoute'
import type { PlacedOrder } from '../../types/order'
import { formatRwf } from '../../utils/format'
import {
  attemptFor,
  buildOrderBody,
  clearAttempt,
  loadAttempt,
  pieceName,
  saveAttempt,
  toPlacedOrder,
} from '../../utils/orderRequest'
import { Button, ButtonLink } from '../ui/Button'
import { OrderSummary } from '../ui/OrderSummary'
import styles from './Checkout.module.css'

const TEXT = {
  page: 'Checkout',
  title: 'checkout',
  continueShopping: 'continue shopping',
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
  momoSupported: 'Mobile money (MoMo) supported.',
  momoNext: 'Click checkout to continue: you’ll see how to pay on the next screen.',
  payerPhone: 'Paying from a different MoMo number? (optional)',
  checkout: 'checkout',
  placing: 'Placing your order…',
  checkFields: 'Please check the highlighted fields.',
}

/** the most characters each field takes (the district is a list) */
const MAX_LENGTH: Partial<Record<FieldName, number>> = {
  name: maxLengths.name,
  email: maxLengths.email,
  phone: maxLengths.phone,
  payerPhone: maxLengths.phone,
  sector: maxLengths.sector,
  address: maxLengths.address,
}

const idOf = (field: FieldName) => `checkout-${field}`
const errorIdOf = (field: FieldName) => `checkout-${field}-error`

interface CheckoutProps {
  items: CartItem[]
  subtotal: number
  /** delivery fee from Mugikari, in RWF */
  shippingFee: number
  /** the owner's payment instructions from Mugikari (null = none set) */
  paymentInstructions: string | null
  onEditCart: () => void
  /** the order went through: show how to pay */
  onOrderPlaced: (order: PlacedOrder) => void
  /** a piece in the bag could not be ordered: the stock shown is out of date */
  onStockChanged: () => void
}

/** The checkout page: contact, delivery in Rwanda, payment, and the order summary. Places the order in Mugikari. */
export function Checkout({
  items,
  subtotal,
  shippingFee,
  paymentInstructions,
  onEditCart,
  onOrderPlaced,
  onStockChanged,
}: CheckoutProps) {
  const { form, errors, setField, blurField, setMarketing, validate } = useCheckoutForm()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const messageRef = useRef<HTMLDivElement>(null)

  const hasItems = items.length > 0
  const shipping = subtotal > 0 ? shippingFee : 0
  const total = subtotal + shipping

  /** props for a text field: value, typing, leaving, and its error */
  const field = (name: FieldName) => ({
    id: idOf(name),
    value: form[name],
    maxLength: MAX_LENGTH[name],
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

  /**
   * Places the order in Mugikari. The same bag and details always go with the same
   * key, so trying again after a lost connection can never make a second order.
   */
  const placeOrder = async () => {
    const body = buildOrderBody(form, items)
    const attempt = attemptFor(loadAttempt(), body, () => crypto.randomUUID())
    saveAttempt(attempt)
    setBusy(true)
    setMessage(TEXT.placing)
    try {
      const order = await createOrder({ idempotencyKey: attempt.key, ...body })
      clearAttempt()
      // "email me about new drops": only once the order is in; a failure here doesn't touch the order
      if (form.marketing) subscribe(body.customer.email, body.customer.name).catch(() => {})
      onOrderPlaced(toPlacedOrder(order, body, items, paymentInstructions))
    } catch (error) {
      setBusy(false)
      setMessage(orderErrorText(error, (label) => pieceName(items, label)))
      messageRef.current?.focus()
      if (isPieceError(error)) onStockChanged()
    }
  }

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    if (busy || !hasItems) return
    const firstWrong = validate()
    if (firstWrong) {
      setMessage(TEXT.checkFields)
      document.getElementById(idOf(firstWrong))?.focus()
      return
    }
    void placeOrder()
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
                    onChange={(event) => setMarketing(event.target.checked)}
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
                    maxLength={maxLengths.notes}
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
                <p className={styles.momo}>{TEXT.momoSupported}</p>
                <p className={styles.note}>{TEXT.momoNext}</p>
                <div className={styles.field}>
                  <label htmlFor={idOf('payerPhone')}>{TEXT.payerPhone}</label>
                  <div className={styles.prefixed}>
                    <span className={styles.prefix}>{COUNTRY_CODE}</span>
                    <input
                      name="payerPhone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="off"
                      placeholder={TEXT.phonePlaceholder}
                      {...field('payerPhone')}
                    />
                  </div>
                  {error('payerPhone')}
                </div>
              </fieldset>

              <Button className={styles.pay} type="submit" aria-disabled={busy ? 'true' : 'false'}>
                <span>{`${TEXT.checkout} ${formatRwf(total)}`}</span>
              </Button>
              <p className={styles.legal}>
                By checking out you agree to our <a href={terms.href}>terms of sale</a>,{' '}
                <a href={shippingPolicy.href}>shipping</a> and <a href={returns.href}>returns</a> policies.
                See our <a href={privacy.href}>privacy policy</a>.
              </p>
              <div
                ref={messageRef}
                className={styles.message}
                role="status"
                aria-live="polite"
                tabIndex={-1}
              >
                {message}
              </div>
            </form>

            <OrderSummary
              items={items}
              subtotal={subtotal}
              shipping={shipping}
              total={total}
              onEditCart={onEditCart}
            />
          </div>
        )}
      </div>
    </section>
  )
}
