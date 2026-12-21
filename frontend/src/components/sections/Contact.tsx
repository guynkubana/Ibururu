import { useRef, useState, type MouseEvent } from 'react'
import { maxLengths } from '../../config/site'
import { contactLinks, policyLinks } from '../../data/navigation'
import { ButtonLink } from '../ui/Button'
import { Layers } from '../ui/Horizon'
import styles from './Contact.module.css'

const TEXT = {
  page: 'Contact',
  name: 'name',
  nameLabel: 'Your name',
  email: 'email',
  emailLabel: 'Your email',
  message: 'message',
  messageLabel: 'Your message',
  note: 'opens your email app with the message ready',
  send: 'send',
  subject: 'message from the ibururu site',
  policies: 'Policies',
}

/** joins the sender's name and email under the message */
const SIGNATURE_SEPARATOR = ' / '
const SIGNATURE_PREFIX = '\n\n- '

/** The contact page: email, Instagram and WhatsApp, and a message that opens in your email app. */
export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const who = [name.trim(), email.trim()].filter(Boolean).join(SIGNATURE_SEPARATOR)
  const body = message.trim() + (who ? SIGNATURE_PREFIX + who : '')
  const mailto = `${contactLinks.email.href}?subject=${encodeURIComponent(TEXT.subject)}&body=${encodeURIComponent(body)}`

  const send = (event: MouseEvent) => {
    if (!message.trim()) {
      event.preventDefault()
      messageRef.current?.focus()
    }
  }

  return (
    <section className={styles.page} id="contact" aria-label={TEXT.page}>
      <div className={styles.backdrop} aria-hidden="true">
        <Layers dawn="var(--g-sky-dawn)" twilight="var(--g-sky-twilight)" />
      </div>
      <div className={styles.wrap}>
        <div className={styles.icons}>
          <a
            href={contactLinks.email.href}
            target="_blank"
            rel="noopener"
            title={contactLinks.email.title}
            aria-label={contactLinks.email.label}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M3.5 7.5l8.5 6 8.5-6" />
            </svg>
          </a>
          <a
            href={contactLinks.instagram.href}
            target="_blank"
            rel="noopener"
            title={contactLinks.instagram.title}
            aria-label={contactLinks.instagram.label}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.2" cy="6.8" r=".6" />
            </svg>
          </a>
          <a
            href={contactLinks.whatsapp.href}
            target="_blank"
            rel="noopener"
            title={contactLinks.whatsapp.title}
            aria-label={contactLinks.whatsapp.label}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 20l1.3-4.2A8 8 0 1 1 8.3 18.8L4 20z" />
              <path d="M9.3 8.6c.3 2.6 2.5 4.9 5.2 5.3l1.1-1.2-1.8-.9-.8.7c-1-.4-1.9-1.3-2.3-2.3l.7-.8-.9-1.8-1.2 1z" />
            </svg>
          </a>
        </div>

        <div className={styles.form}>
          <input
            type="text"
            placeholder={TEXT.name}
            aria-label={TEXT.nameLabel}
            autoComplete="name"
            maxLength={maxLengths.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <input
            type="email"
            placeholder={TEXT.email}
            aria-label={TEXT.emailLabel}
            autoComplete="email"
            maxLength={maxLengths.email}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <textarea
            ref={messageRef}
            rows={3}
            placeholder={TEXT.message}
            aria-label={TEXT.messageLabel}
            maxLength={maxLengths.message}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <div className={styles.actions}>
            <span className={styles.note}>{TEXT.note}</span>
            <ButtonLink href={mailto} target="_blank" rel="noopener" onClick={send}>
              {TEXT.send}
            </ButtonLink>
          </div>
        </div>

        <nav className={styles.legal} aria-label={TEXT.policies}>
          {policyLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
