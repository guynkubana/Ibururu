import { useRef, useState, type SubmitEvent } from 'react'
import { ApiError, subscribe } from '../../api/client'
import { drop, maxLengths } from '../../config/site'
import { contactLinks, POLICIES_HREF } from '../../data/navigation'
import { policy } from '../../data/policies'
import { PasswordDialog } from '../ui/PasswordDialog'
import styles from './Holding.module.css'

const TEXT = {
  brand: 'IBURURU',
  emailLabel: 'Email',
  emailPlaceholder: 'EMAIL',
  join: 'JOIN',
  knowPassword: 'I know the password',
  policies: 'policies',
  invalid: 'Please enter a valid email.',
  wait: 'One moment…',
  joined: 'You’re on the list. Thank you.',
  failed: `Something went wrong. Try again or write to ${policy.email}.`,
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface HoldingProps {
  /** hide the holding content (the policies page is open over it) */
  hidden: boolean
  dialogOpen: boolean
  onOpenDialog: () => void
  onCloseDialog: () => void
  onUnlock: (password: string) => Promise<boolean>
}

/** The holding page shown until the drop is live: the note, sign-up, and the private password window. */
export function Holding({
  hidden,
  dialogOpen,
  onOpenDialog,
  onCloseDialog,
  onUnlock,
}: HoldingProps) {
  const emailRef = useRef<HTMLInputElement>(null)
  const knowRef = useRef<HTMLButtonElement>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [joined, setJoined] = useState(false)

  /** Adds the email to the newsletter in Mugikari. */
  const signUp = async (event: SubmitEvent) => {
    event.preventDefault()
    if (busy) return
    const email = emailRef.current?.value.trim() ?? ''
    if (!EMAIL_PATTERN.test(email)) {
      setMessage(TEXT.invalid)
      emailRef.current?.focus()
      return
    }
    setBusy(true)
    setMessage(TEXT.wait)
    try {
      await subscribe(email)
      setJoined(true)
      setMessage(TEXT.joined)
    } catch (error) {
      setBusy(false)
      // Mugikari checks the address too
      const refused = error instanceof ApiError && error.code === 'VALIDATION_ERROR'
      setMessage(refused ? TEXT.invalid : TEXT.failed)
      if (refused) emailRef.current?.focus()
    }
  }

  const closeDialog = () => {
    onCloseDialog()
    knowRef.current?.focus()
  }

  return (
    <>
      {!hidden && (
        <>
          <div className={dialogOpen ? `${styles.hold} ${styles.away}` : styles.hold} inert={dialogOpen}>
            {/* the name is in the wordmark at the top; this heading is for screen readers */}
            <h1 className="vh">{TEXT.brand}</h1>
            <p className={styles.note}>{drop.note}</p>
            {!joined && (
              <form className={styles.row} noValidate onSubmit={signUp}>
                <label className="vh" htmlFor="hem">
                  {TEXT.emailLabel}
                </label>
                <input
                  ref={emailRef}
                  id="hem"
                  name="email"
                  type="email"
                  placeholder={TEXT.emailPlaceholder}
                  autoComplete="email"
                  maxLength={maxLengths.email}
                />
                <button className={styles.join} type="submit" disabled={busy}>
                  {TEXT.join}
                </button>
              </form>
            )}
            <div className={styles.message} role="status" aria-live="polite">
              {message}
            </div>
          </div>

          <div className={dialogOpen ? `${styles.foot} ${styles.away}` : styles.foot} inert={dialogOpen}>
            <a href={contactLinks.instagram.href} target="_blank" rel="noopener">
              {policy.instagram}
            </a>
            <button ref={knowRef} type="button" onClick={onOpenDialog}>
              {TEXT.knowPassword}
            </button>
            <a href={POLICIES_HREF}>{TEXT.policies}</a>
          </div>
        </>
      )}

      {dialogOpen && <PasswordDialog onClose={closeDialog} onUnlock={onUnlock} />}
    </>
  )
}
