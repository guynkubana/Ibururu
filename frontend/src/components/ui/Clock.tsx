import type { ReactNode } from 'react'
import { clock } from '../../config/site'
import { POLICIES_HREF } from '../../data/navigation'
import { useClock } from '../../hooks/useClock'
import styles from './Clock.module.css'

const TEXT = {
  place: 'Kigali, Rwanda',
  policies: 'policies',
}

interface ClockProps {
  /** the cart button, shown before the place name */
  cartButton?: ReactNode
  showPolicies: boolean
}

/** Top right of the header: time and date in Kigali, the place, and the policies link. */
export function Clock({ cartButton, showPolicies }: ClockProps) {
  const { time, date } = useClock()

  return (
    <div className={styles.clock} aria-label={clock.label}>
      <div className={styles.timeRow}>
        <div className={styles.time}>{time}</div>
      </div>
      <div className={styles.date}>{date}</div>
      <div className={styles.place}>
        {cartButton}
        <span>{TEXT.place}</span>
      </div>
      {showPolicies && (
        <a className={styles.policies} href={POLICIES_HREF}>
          {TEXT.policies}
        </a>
      )}
    </div>
  )
}
