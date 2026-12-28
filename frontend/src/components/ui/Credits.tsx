import { useEffect, useRef, type MouseEvent } from 'react'
import { credits, instagramUrl } from '../../data/credits'
import { Layers } from './Horizon'
import styles from './Credits.module.css'

const TEXT = {
  title: 'Credits',
  close: 'Close',
}

interface CreditsProps {
  onClose: () => void
}

/** The credits: a small square-edged window, in the sky's colours, over the blurred home page. */
export function Credits({ onClose }: CreditsProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="crt"
      onClick={closeOnBackdrop}
    >
      <div className={styles.card}>
        <div className={styles.sky} aria-hidden="true">
          <Layers dawn="var(--g-sky-dawn)" twilight="var(--g-sky-twilight)" />
        </div>
        <div className={styles.body}>
          <h2 id="crt">{TEXT.title}</h2>
          {credits.map((credit) => (
            <p key={credit.handle}>
              {credit.role}{' '}
              <a href={instagramUrl(credit.handle)} target="_blank" rel="noopener">
                {credit.handle}
              </a>
            </p>
          ))}
        </div>
        <button ref={closeRef} type="button" className={styles.close} aria-label={TEXT.close} onClick={onClose}>
          &times;
        </button>
      </div>
    </div>
  )
}
