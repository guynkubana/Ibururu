import { useRef, useState, type SubmitEvent } from 'react'
import { drop } from '../../config/site'
import { contactLinks, POLICIES_HREF } from '../../data/navigation'
import { policy } from '../../data/policies'
import { PasswordDialog } from '../ui/PasswordDialog'
import styles from './Holding.module.css'

const TEXT = {
  title: 'IBURURU',
  emailLabel: 'Email',
  emailPlaceholder: 'EMAIL',
  join: 'JOIN',
  knowPassword: 'I know the password',
  policies: 'policies',
  logoLabel: 'IBURURU: switch between dawn and twilight',
  logoTitle: 'Switch between dawn and twilight',
  invalid: 'Please enter a valid email.',
  openEmailApp: 'Your email app should open. Press send to finish.',
  wait: 'One moment…',
  joined: 'You’re on the list. Thank you.',
  failed: `Something went wrong. Try again or write to ${policy.email}.`,
  mailSubject: 'subscribe me to ibururu',
  mailBody: 'please add me to the list: ',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface HoldingProps {
  /** hide the holding content (the policies page is open over it) */
  hidden: boolean
  dialogOpen: boolean
  onOpenDialog: () => void
  onCloseDialog: () => void
  onUnlock: (password: string) => Promise<boolean>
  onToggleSeason: () => void
}

/** The holding page shown until the drop is live: logo, sign-up, and the private password window. */
export function Holding({
  hidden,
  dialogOpen,
  onOpenDialog,
  onCloseDialog,
  onUnlock,
  onToggleSeason,
}: HoldingProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const knowRef = useRef<HTMLButtonElement>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [joined, setJoined] = useState(false)

  const signUp = async (event: SubmitEvent) => {
    event.preventDefault()
    const email = emailRef.current?.value.trim() ?? ''
    if (!EMAIL_PATTERN.test(email)) {
      setMessage(TEXT.invalid)
      emailRef.current?.focus()
      return
    }
    if (!drop.signupEndpoint) {
      setMessage(TEXT.openEmailApp)
      window.location.href = `${contactLinks.email.href}?subject=${encodeURIComponent(TEXT.mailSubject)}&body=${encodeURIComponent(TEXT.mailBody + email)}`
      return
    }
    setBusy(true)
    setMessage(TEXT.wait)
    try {
      const response = await fetch(drop.signupEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(formRef.current ?? undefined),
      })
      if (!response.ok) throw new Error(String(response.status))
      setJoined(true)
      setMessage(TEXT.joined)
    } catch {
      setBusy(false)
      setMessage(TEXT.failed)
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
          <div className={styles.hold} inert={dialogOpen}>
            <h1 className={styles.title}>{TEXT.title}</h1>
            <p className={styles.note}>{drop.note}</p>
            {!joined && (
              <form ref={formRef} className={styles.row} noValidate onSubmit={signUp}>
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

          <div className={styles.foot} inert={dialogOpen}>
            <a href={contactLinks.instagram.href} target="_blank" rel="noopener">
              {policy.instagram}
            </a>
            <button ref={knowRef} type="button" onClick={onOpenDialog}>
              {TEXT.knowPassword}
            </button>
            <a href={POLICIES_HREF}>{TEXT.policies}</a>
          </div>

          <button
            type="button"
            className={styles.logo}
            aria-label={TEXT.logoLabel}
            title={TEXT.logoTitle}
            onClick={onToggleSeason}
            inert={dialogOpen}
          />
        </>
      )}

      {dialogOpen && <PasswordDialog onClose={closeDialog} onUnlock={onUnlock} />}
    </>
  )
}
