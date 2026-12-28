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
  /** on a sub-page: the wordmark links back home and a horizon line runs under the header */
  sub: boolean
  /** the wordmark that switches dawn / twilight (home page) */
  showWordmark: boolean
  showPolicies: boolean
  intro: boolean
  /** true while the password window is open */
  inert: boolean
  onToggleSeason: () => void
  cartButton?: ReactNode
}

/** The IBURURU lettering (public/wordmark.png), drawn in the theme's text colour. */
const Letters = () => <span className={styles.letters} role="img" aria-label={TEXT.brand} />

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
            <Letters />
          </a>
        )}
        {sub && (
          <a className={`${styles.wordmark} ${styles.pinned}`} href={HOME_HREF} aria-label={TEXT.backHome}>
            <Letters />
          </a>
        )}
      </div>
      <Clock cartButton={cartButton} showPolicies={showPolicies} />
    </header>
  )
}
