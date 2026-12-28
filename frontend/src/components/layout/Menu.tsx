import { useRef, useState, type CSSProperties } from 'react'
import { mainMenu } from '../../data/navigation'
import { Credits } from '../ui/Credits'
import styles from './Menu.module.css'

const TEXT = {
  credits: 'credits',
  more: 'Show more',
  back: 'Back to main menu',
}

interface MenuProps {
  intro: boolean
  creditsOpen: boolean
  onCredits: (open: boolean) => void
}

/**
 * The menu plate at the bottom of the home page. Links come from data/navigation.ts.
 * ">" slides the four links out and "credits" in; the plate itself stays still.
 */
export function Menu({ intro, creditsOpen, onCredits }: MenuProps) {
  const [more, setMore] = useState(false)
  const creditsRef = useRef<HTMLButtonElement>(null)
  const className = [styles.menu, intro && styles.intro, more && styles.more].filter(Boolean).join(' ')

  const closeCredits = () => {
    onCredits(false)
    creditsRef.current?.focus()
  }

  return (
    <>
      <nav className={className} aria-label="Main" inert={creditsOpen}>
        <div className={styles.view}>
          <div className={`${styles.pane} ${styles.first}`} inert={more}>
            {mainMenu.map((link, index) => (
              <a key={link.href} href={link.href} style={{ '--i': index } as CSSProperties}>
                {link.label}
              </a>
            ))}
          </div>
          <div className={`${styles.pane} ${styles.second}`} inert={!more}>
            <button ref={creditsRef} type="button" onClick={() => onCredits(true)}>
              {TEXT.credits}
            </button>
          </div>
        </div>
        <button
          type="button"
          className={styles.toggle}
          aria-label={more ? TEXT.back : TEXT.more}
          aria-expanded={more}
          onClick={() => setMore((m) => !m)}
        >
          &gt;
        </button>
      </nav>
      {creditsOpen && <Credits onClose={closeCredits} />}
    </>
  )
}
