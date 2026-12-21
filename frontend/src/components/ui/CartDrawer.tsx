import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react'
import { PAGE_HREFS } from '../../hooks/useHashRoute'
import type { CartItem } from '../../hooks/useCart'
import { formatRwf } from '../../utils/format'
import { ButtonLink } from './Button'
import { BagIcon } from './CartButton'
import styles from './CartDrawer.module.css'

const TEXT = {
  cart: 'Cart',
  close: 'Close cart',
  empty: 'nothing yet. the sun is still up.',
  fewer: 'One fewer',
  more: 'One more',
  remove: 'remove',
  subtotal: 'subtotal',
  checkout: 'checkout',
  shippingNote: 'Shipping calculated at checkout (Rwandan flat rate)',
  limit: 'That’s all we have in that size.',
  limitOneSize: 'That’s all we have.',
}

const DETAIL_SEPARATOR = ' · '

const keyOf = (item: CartItem) => `${item.productId}|${item.color}|${item.size}`

interface CartDrawerProps {
  open: boolean
  items: CartItem[]
  count: number
  subtotal: number
  onClose: () => void
  onChange: (index: number, delta: number) => void
  onRemove: (index: number) => void
}

/** The cart: slides in from the right over a dimmed page. */
export function CartDrawer({ open, items, count, subtotal, onClose, onChange, onRemove }: CartDrawerProps) {
  /** the line whose "+" hit the stock, showing the red note */
  const [limitKey, setLimitKey] = useState<string | null>(null)
  if (!open && limitKey !== null) setLimitKey(null)

  const more = (item: CartItem, index: number) => {
    if (item.quantity >= item.stock) {
      setLimitKey(keyOf(item))
      return
    }
    setLimitKey(null)
    onChange(index, 1)
  }

  const fewer = (index: number) => {
    setLimitKey(null)
    onChange(index, -1)
  }

  const removeLine = (index: number) => {
    setLimitKey(null)
    onRemove(index)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const empty = items.length === 0

  const goToCheckout = (event: MouseEvent) => {
    if (empty) {
      event.preventDefault()
      return
    }
    // already on the checkout page: the address won't change, so close the drawer here
    if (window.location.hash === PAGE_HREFS.checkout) onClose()
  }

  return (
    <>
      <div className={open ? `${styles.scrim} ${styles.open}` : styles.scrim} onClick={onClose} />
      <aside className={open ? `${styles.drawer} ${styles.open}` : styles.drawer} aria-label={TEXT.cart}>
        <div className={styles.head}>
          <span className={styles.title} role="img" aria-label={TEXT.cart}>
            <BagIcon />
            <span>{count}</span>
          </span>
          <button type="button" className={styles.close} aria-label={TEXT.close} onClick={onClose}>
            &times;
          </button>
        </div>

        <div className={styles.list}>
          {empty ? (
            <div className={`voice ${styles.empty}`}>{TEXT.empty}</div>
          ) : (
            items.map((item, index) => (
              <div className={styles.item} key={keyOf(item)}>
                <i
                  className={styles.swatch}
                  style={item.swatch ? ({ '--m': item.swatch } as CSSProperties) : undefined}
                />
                <div className={styles.details}>
                  <div>{item.product.name}</div>
                  <div className={styles.options}>
                    {[item.color, item.size].filter(Boolean).join(DETAIL_SEPARATOR)}
                  </div>
                  <div className={styles.quantity}>
                    <button type="button" aria-label={TEXT.fewer} onClick={() => fewer(index)}>
                      &minus;
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={TEXT.more} onClick={() => more(item, index)}>
                      +
                    </button>
                  </div>
                  {limitKey === keyOf(item) && (
                    <div className={styles.limit} role="status">
                      {item.size ? TEXT.limit : TEXT.limitOneSize}
                    </div>
                  )}
                </div>
                <div className={styles.right}>
                  <div className={styles.lineTotal}>{formatRwf(item.lineTotal)}</div>
                  <button type="button" className={styles.remove} onClick={() => removeLine(index)}>
                    {TEXT.remove}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div>
          <div className={styles.total}>
            <span>{TEXT.subtotal}</span>
            <span>{formatRwf(subtotal)}</span>
          </div>
          <ButtonLink
            className={styles.checkout}
            href={PAGE_HREFS.checkout}
            aria-disabled={empty ? 'true' : 'false'}
            onClick={goToCheckout}
          >
            {TEXT.checkout}
          </ButtonLink>
          <div className={styles.note}>{TEXT.shippingNote}</div>
        </div>
      </aside>
    </>
  )
}
