import type { CSSProperties } from 'react'
import { mainMenu } from '../../data/navigation'
import styles from './Menu.module.css'

interface MenuProps {
  intro: boolean
}

/** The menu plate at the bottom of the home page. Links come from data/navigation.ts. */
export function Menu({ intro }: MenuProps) {
  return (
    <nav className={intro ? `${styles.menu} ${styles.intro}` : styles.menu} aria-label="Main">
      {mainMenu.map((link, index) => (
        <a key={link.href} href={link.href} style={{ '--i': index } as CSSProperties}>
          {link.label}
        </a>
      ))}
    </nav>
  )
}
