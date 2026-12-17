import type { ReactNode } from 'react'
import { HOME_HREF } from '../../data/navigation'
import { Clock } from '../ui/Clock'
import styles from './Header.module.css'

const TEXT = {
  brand: 'IBURURU',
  switchTitle: 'Switch between dawn and twilight',
  backHome: 'ibururu, back to home',
}

interface HeaderProps {
  /** on a sub-page: the small sun logo and a horizon line replace the wordmark */
  sub: boolean
  /** the wordmark plate (home page of the live site only) */
  showWordmark: boolean
  showPolicies: boolean
  intro: boolean
  /** true while the password window is open */
  inert: boolean
  onToggleSeason: () => void
  cartButton?: ReactNode
}

export function Header({
  sub,
  showWordmark,
  showPolicies,
  intro,
  inert,
  onToggleSeason,
  cartButton,
}: HeaderProps) {
  const className = [styles.top, sub && styles.sub, intro && styles.intro].filter(Boolean).join(' ')

  return (
    <header className={className} inert={inert}>
      <div className={styles.brand}>
        {showWordmark && (
          <a
            className={styles.wordmark}
            href={HOME_HREF}
            title={TEXT.switchTitle}
            onClick={(event) => {
              event.preventDefault()
              onToggleSeason()
            }}
          >
            <span>{TEXT.brand}</span>
          </a>
        )}
        {sub && <a className={styles.sunmini} href={HOME_HREF} aria-label={TEXT.backHome} />}
      </div>
      <Clock cartButton={cartButton} showPolicies={showPolicies} />
    </header>
  )
}
