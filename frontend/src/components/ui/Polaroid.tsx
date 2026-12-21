import type { CSSProperties, MouseEvent } from 'react'
import type { PlacedPolaroid } from '../../hooks/useAlbum'
import { SunFrame } from './Horizon'
import styles from './Polaroid.module.css'

interface PolaroidProps {
  placed: PlacedPolaroid
  /** opens the magnified view, starting from this polaroid */
  onOpen: (polaroid: HTMLElement) => void
}

/** A polaroid on an album page: placed, tilted, sometimes taped. Its photo, or a sun placeholder. */
export function Polaroid({ placed, onOpen }: PolaroidProps) {
  const { photo, left, top, width, rotation, taped } = placed

  const open = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation() // don't turn the page
    onOpen(event.currentTarget)
  }

  return (
    <button
      type="button"
      className={taped ? `${styles.polaroid} ${styles.taped}` : styles.polaroid}
      data-r={rotation}
      style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, '--r': `${rotation}deg` } as CSSProperties}
      aria-label={`Open photo: ${photo.name}`}
      onClick={open}
    >
      <SunFrame className={styles.photo} style={{ '--k0': `${photo.sunk}%` } as CSSProperties}>
        {photo.src && <img src={photo.src} alt="" />}
      </SunFrame>
    </button>
  )
}
