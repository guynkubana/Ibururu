import { useRef, type CSSProperties, type KeyboardEvent } from 'react'
import type { StoreProduct } from '../../types/api'
import { formatRwf } from '../../utils/format'
import { SunFrame } from './Horizon'
import styles from './ProductCard.module.css'

const TEXT = {
  soldOut: 'sold out',
  viewOnly: 'view only',
}

interface ProductCardProps {
  product: StoreProduct
  /** opens the product view; the picture element is where its zoom starts */
  onOpen: (product: StoreProduct, picture: HTMLElement) => void
}

/** One piece in the shop grid: a tiny horizon (or its cover photo), name, price (or "view only"), colour dots. */
export function ProductCard({ product, onOpen }: ProductCardProps) {
  const pictureRef = useRef<HTMLDivElement>(null)
  // gallery pieces are shown, not sold: "view only" takes the price's place
  const price = product.forSale ? formatRwf(product.price) : TEXT.viewOnly
  const cover = product.images?.[0]

  const open = () => {
    if (pictureRef.current) onOpen(product, pictureRef.current)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      open()
    }
  }

  return (
    <div
      className={product.soldOut ? `${styles.card} ${styles.soldOutCard}` : styles.card}
      role="button"
      tabIndex={0}
      aria-label={`${product.name}, ${price}${product.soldOut ? `, ${TEXT.soldOut}` : ''}`}
      style={{ '--k0': `${product.sunk}%` } as CSSProperties}
      onClick={open}
      onKeyDown={onKeyDown}
    >
      <SunFrame ref={pictureRef} className={styles.picture}>
        {cover && <img className={styles.cover} src={cover} alt="" draggable={false} />}
        {product.soldOut && (
          <span className={`${styles.soldOut} voice`} data-overlay="">
            {TEXT.soldOut}
          </span>
        )}
      </SunFrame>
      <div className={styles.meta}>
        <span>{product.name}</span>
        <span className={styles.price}>{price}</span>
      </div>
      <div className={styles.dots}>
        {product.colors.map((color) => (
          <i key={color.name} style={{ background: color.hex }} />
        ))}
      </div>
    </div>
  )
}
