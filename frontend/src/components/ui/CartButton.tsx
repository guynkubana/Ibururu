import styles from './CartButton.module.css'

/** The bag icon (header button and drawer title). */
export function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 3.5h2.6l2.2 11.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 7.5H6.2" />
      <circle cx="9.5" cy="19.5" r="1.3" />
      <circle cx="16.5" cy="19.5" r="1.3" />
    </svg>
  )
}

interface CartButtonProps {
  count: number
  onOpen: () => void
}

/** Bag icon and item count in the header; opens the cart drawer. */
export function CartButton({ count, onOpen }: CartButtonProps) {
  return (
    <button type="button" className={styles.button} aria-label="Open cart" onClick={onOpen}>
      <BagIcon />
      <span>{count}</span>
    </button>
  )
}
