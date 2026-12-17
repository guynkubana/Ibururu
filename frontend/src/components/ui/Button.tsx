import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

const join = (extra?: string) => (extra ? `${styles.btn} ${extra}` : styles.btn)

/** The outlined button with the arrow (→), as a <button>. */
export function Button({ className, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={join(className)} {...rest} />
}

/** The same button as a link, e.g. "checkout" or "send". */
export function ButtonLink({ className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={join(className)} {...rest} />
}
