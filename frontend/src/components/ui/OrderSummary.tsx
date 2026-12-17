import type { CSSProperties } from 'react'
import type { CartItem } from '../../hooks/useCart'
import { formatRwf } from '../../utils/format'
import styles from './OrderSummary.module.css'

const TEXT = {
  title: 'Order summary',
  subtotal: 'Subtotal',
  shipping: 'Shipping',
  shippingKind: 'flat rate',
  total: 'Total',
  editCart: 'edit cart',
}

const DETAIL_SEPARATOR = ' · '

interface OrderSummaryProps {
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  onEditCart: () => void
}

/** The right-hand column of the checkout: each piece, then subtotal, shipping and total. */
export function OrderSummary({ items, subtotal, shipping, total, onEditCart }: OrderSummaryProps) {
  return (
    <aside className={styles.summary} aria-label={TEXT.title}>
      <h2>{TEXT.title}</h2>
      <div>
        {items.map((item) => (
          <div className={styles.item} key={`${item.productId}|${item.color}|${item.size}`}>
            <div
              className={styles.thumb}
              style={item.swatch ? ({ '--m': item.swatch } as CSSProperties) : undefined}
            >
              <span className={styles.quantity}>{item.quantity}</span>
            </div>
            <div className={styles.name}>
              {item.product.name}
              <small>{[item.color, item.size].filter(Boolean).join(DETAIL_SEPARATOR)}</small>
            </div>
            <div className={styles.price}>{formatRwf(item.lineTotal)}</div>
          </div>
        ))}
      </div>
      <div className={styles.row}>
        <span>{TEXT.subtotal}</span>
        <span>{formatRwf(subtotal)}</span>
      </div>
      <div className={styles.row}>
        <span>
          {TEXT.shipping}
          <small>{TEXT.shippingKind}</small>
        </span>
        <span>{formatRwf(shipping)}</span>
      </div>
      <div className={`${styles.row} ${styles.total}`}>
        <span>{TEXT.total}</span>
        <span>{formatRwf(total)}</span>
      </div>
      <button className={styles.edit} type="button" onClick={onEditCart}>
        {TEXT.editCart}
      </button>
    </aside>
  )
}
