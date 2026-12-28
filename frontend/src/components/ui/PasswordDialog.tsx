import { useEffect, useRef, useState, type SubmitEvent, type MouseEvent } from 'react'
import { maxLengths } from '../../config/site'
import { Button } from './Button'
import styles from './PasswordDialog.module.css'

const TEXT = {
  title: 'password',
  label: 'Password',
  show: 'Show password',
  hide: 'Hide password',
  enter: 'enter',
  back: 'back',
  wrong: 'Incorrect password.',
}

/** Small delay before focusing the field, so the dialog has appeared. */
const FOCUS_DELAY_MS = 30

interface PasswordDialogProps {
  onClose: () => void
  /** resolves true when the password is right */
  onUnlock: (password: string) => Promise<boolean>
}

/**
 * The private-access window on the holding page: no card, it takes the email box's place on the sky.
 * Mounted only while open, so it always starts empty.
 */
export function PasswordDialog({ onClose, onUnlock }: PasswordDialogProps) {
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = window.setTimeout(() => inputRef.current?.focus(), FOCUS_DELAY_MS)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (await onUnlock(value)) return
    setError(TEXT.wrong)
    // restart the shake animation
    const card = cardRef.current
    if (card) {
      card.classList.remove(styles.bad)
      card.getBoundingClientRect()
      card.classList.add(styles.bad)
    }
    inputRef.current?.select()
  }

  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwt"
      onClick={closeOnBackdrop}
    >
      <div className={styles.card} ref={cardRef}>
        <h2 className={styles.title} id="pwt">
          {TEXT.title}
        </h2>
        <form className={styles.row} onSubmit={submit}>
          <div className={styles.field}>
            <label className="vh" htmlFor="hpw">
              {TEXT.label}
            </label>
            <input
              ref={inputRef}
              id="hpw"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              maxLength={maxLengths.password}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
            {/* the eye icon; crossed out while the password is shown */}
            <button
              type="button"
              className={styles.show}
              aria-label={visible ? TEXT.hide : TEXT.show}
              aria-pressed={visible}
              onClick={() => setVisible((v) => !v)}
            />
          </div>
          <Button className={styles.enter} type="submit">
            {TEXT.enter}
          </Button>
        </form>
        <div className={styles.error} role="status">
          {error}
        </div>
        <button type="button" className={styles.back} onClick={onClose}>
          {TEXT.back}
        </button>
      </div>
    </div>
  )
}
