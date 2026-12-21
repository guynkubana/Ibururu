import { clock } from '../../config/site'
import { policy } from '../../data/policies'
import type { PlacedOrder } from '../../types/order'
import { formatRwf } from '../../utils/format'
import styles from './Receipt.module.css'

const TEXT = {
  receipt: 'Receipt',
  order: (n: number) => `Order #${n}`,
  subtotal: 'subtotal',
  delivery: 'delivery',
  total: 'total',
  payment: 'Payment: MoMo, waiting for confirmation',
  paidOn: (date: string) => `Marked as paid by you on ${date}`,
  footer: `IBURURU · Kigali · WhatsApp ${policy.phone} · ${policy.email}`,
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: clock.timeZone,
}

/** "21 Dec 2026, 17:40", in Kigali time */
const formatDate = (iso: string) => new Date(iso).toLocaleString(clock.locale, DATE_FORMAT)

/**
 * The receipt for an order. On screen it sits in a panel; printed (or saved as PDF)
 * it is the only thing on the page, in the dawn colours on paper.
 */
export function Receipt({ order }: { order: PlacedOrder }) {
  const { customer } = order
  return (
    <article className={styles.receipt} aria-label={TEXT.receipt}>
      <header className={styles.top}>
        <i className={styles.logo} aria-hidden="true" />
        <div className={styles.ref}>
          <div>{TEXT.order(order.orderNumber)}</div>
          <small>{formatDate(order.placedAt)}</small>
        </div>
      </header>

      <div className={styles.customer}>
        <div>{customer.name}</div>
        <div>{[customer.email, customer.phone].join(' · ')}</div>
        <div>{customer.address}</div>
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
      </div>

      <div className={styles.totals}>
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

      <div className={styles.payment}>
        <div>{TEXT.payment}</div>
        {order.paidAt && <div>{TEXT.paidOn(formatDate(order.paidAt))}</div>}
      </div>

      <footer className={styles.footer}>{TEXT.footer}</footer>
    </article>
  )
}
