import type { CSSProperties } from 'react'
import type { AlbumStage } from '../../hooks/useAlbum'
import styles from './BinderRings.module.css'

/** how many coils bind the album (and how many holes are punched in each page) */
const COIL_COUNT = 15

const rows = { '--rows': COIL_COUNT } as CSSProperties

/** One coil: a wire arching from a hole on the left page to the matching hole on the right. */
function Coil() {
  const arc = 'M0 8.6C24 3.2 76 3.2 100 9.2'
  return (
    <svg className={styles.coil} viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true">
      <path className={styles.shadow} transform="translate(0,1.2)" d={arc} />
      <path className={styles.wire} d={arc} />
      <path className={styles.shine} transform="translate(0,-.7)" d={arc} />
    </svg>
  )
}

interface BinderRingsProps {
  stage: AlbumStage
}

/** The coil binding down the spine. While the album is closed, only the half over the cover shows. */
export function BinderRings({ stage }: BinderRingsProps) {
  const className = [styles.rings, stage === 'closed' && styles.closed, stage === 'end' && styles.end]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: COIL_COUNT }, (_, i) => (
        <div className={styles.segment} key={i}>
          <Coil />
        </div>
      ))}
    </div>
  )
}

interface HolesProps {
  /** which edge of the page the holes run down */
  side: 'left' | 'right'
  /** on a cover the hole rims are drawn in the cover's colours */
  cover?: boolean
}

/** The punched holes down a page's spine edge, one per coil. */
export function Holes({ side, cover = false }: HolesProps) {
  const className = [styles.holes, styles[side], cover && styles.coverHoles].filter(Boolean).join(' ')
  return <i className={className} style={rows} />
}
