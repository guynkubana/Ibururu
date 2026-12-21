import { checkout } from '../../config/site'
import { policy } from '../../data/policies'
import { PAGE_HREFS } from '../../hooks/useHashRoute'
import type { PlacedOrder } from '../../types/order'
import { formatRwf } from '../../utils/format'
import { Button, ButtonLink } from '../ui/Button'
import { Receipt } from '../ui/Receipt'
import styles from './Order.module.css'

const TEXT = {
  page: 'Your order',
  order: (n: number) => `order #${n}`,
  inProgress: (n: number) => `order #${n} · in progress`,
  thanks: (name: string) => `Thank you, ${name}.`,
  howToPay: 'How to pay',
  noInstructions: 'We’ll send you the payment details shortly.',
  subtotal: 'subtotal',
  delivery: 'delivery',
  total: 'total',
  payWithin: (hours: number) => `Please pay within ${hours} hours, or the order is cancelled.`,
  emailLater: (email: string) => `We’ll email ${email} once your payment is confirmed.`,
  paymentDone: 'payment done',
  checking: 'Thank you. We’ll check your payment and email you once it’s confirmed.',
  print: 'print / save as PDF',
  backToShop: 'back to the shop',
  none: 'No order yet.',
  contact: `Questions? WhatsApp ${policy.phone} · ${policy.email}`,
}

interface OrderProps {
  /** the latest order placed in this browser */
  order: PlacedOrder | null
  /** the buyer says they have paid */
  onPaymentDone: () => void
}

/**
 * The order page: first how to pay, then (after "payment done") the order in
 * progress with its receipt.
 */
export function Order({ order, onPaymentDone }: OrderProps) {
  if (!order) {
    return (
      <section className={styles.page} id="order" aria-label={TEXT.page}>
        <div className={styles.empty}>
          <p>{TEXT.none}</p>
          <ButtonLink href={PAGE_HREFS.shop}>{TEXT.backToShop}</ButtonLink>
        </div>
      </section>
    )
  }

  const paid = order.paidAt !== null

  return (
    <section className={styles.page} id="order" aria-label={TEXT.page}>
      <div className={styles.wrap}>
        <h1 className={`${styles.title} voice`}>
          {paid ? TEXT.inProgress(order.orderNumber) : TEXT.order(order.orderNumber)}
        </h1>

        {paid ? (
          <>
            <p className={styles.lead}>{TEXT.checking}</p>
            <Receipt order={order} />
            <div className={styles.actions}>
              <Button onClick={() => window.print()}>{TEXT.print}</Button>
              <a className={styles.back} href={PAGE_HREFS.shop}>
                {TEXT.backToShop}
              </a>
            </div>
          </>
        ) : (
          <>
            <p className={styles.lead}>{TEXT.thanks(order.customer.name)}</p>

            <div className={styles.howToPay}>
              <h2>{TEXT.howToPay}</h2>
              <p className={styles.instructions}>{order.paymentInstructions || TEXT.noInstructions}</p>
            </div>

            <div className={styles.lines}>
              {order.items.map((item, index) => (
                <div className={styles.line} key={index}>
                  <span className={styles.piece}>
                    {item.name}
                    {item.details && <small>{item.details}</small>}
                  </span>
                  <span className={styles.quantity}>× {item.quantity}</span>
                  <span>{formatRwf(item.lineTotal)}</span>
                </div>
              ))}
              <div className={styles.row}>
                <span>{TEXT.subtotal}</span>
                <span>{formatRwf(order.subtotal)}</span>
              </div>
              <div className={styles.row}>
                <span>{TEXT.delivery}</span>
                <span>{formatRwf(order.shippingFee)}</span>
              </div>
              <div className={`${styles.row} ${styles.total}`}>
                <span>{TEXT.total}</span>
                <span>{formatRwf(order.total)}</span>
              </div>
            </div>

            <p className={styles.note}>{TEXT.payWithin(checkout.payWithinHours)}</p>
            <p className={styles.note}>{TEXT.emailLater(order.customer.email)}</p>

            <Button className={styles.done} onClick={onPaymentDone}>
              {TEXT.paymentDone}
            </Button>
          </>
        )}

        <p className={styles.contact}>{TEXT.contact}</p>
      </div>
    </section>
  )
}
