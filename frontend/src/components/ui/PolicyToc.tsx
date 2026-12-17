import type { Ref } from 'react'
import { policyLinks } from '../../data/navigation'
import styles from './PolicyToc.module.css'

interface PolicyTocProps {
  ref?: Ref<HTMLElement>
  /** the section being read, e.g. "#shipping" */
  active: string
}

/** The policies' side list (a bar at the top on narrow screens), marking the section being read. */
export function PolicyToc({ ref, active }: PolicyTocProps) {
  return (
    <nav ref={ref} className={styles.toc} aria-label="Policies">
      {policyLinks.map((link) => (
        <a key={link.href} href={link.href} aria-current={link.href === active ? 'true' : 'false'}>
          {link.tocLabel}
          {link.tocMore && <span className={styles.more}>{link.tocMore}</span>}
        </a>
      ))}
    </nav>
  )
}
