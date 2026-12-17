import type { HTMLAttributes, Ref } from 'react'
import styles from './Horizon.module.css'

interface LayersProps {
  /** background in dawn, e.g. "var(--g-sky-dawn)" */
  dawn: string
  /** background in twilight */
  twilight: string
}

/** A dawn layer and a twilight layer on top of each other; the theme cross-fades between them. */
export function Layers({ dawn, twilight }: LayersProps) {
  return (
    <>
      <i className={`${styles.layer} ${styles.dawn}`} style={{ background: dawn }} />
      <i className={`${styles.layer} ${styles.twilight}`} style={{ background: twilight }} />
    </>
  )
}

const SUN = { dawn: 'var(--g-sun-dawn)', twilight: 'var(--g-sun-twilight)' }

interface HorizonProps {
  /** the rays around the sun (only on the big home horizon) */
  glow?: boolean
}

/** Sky, sun, ground and the sun's reflection. Full screen on the home page, small inside a SunFrame. */
export function Horizon({ glow = true }: HorizonProps) {
  return (
    <>
      <div className={styles.sky}>
        <Layers dawn="var(--g-sky-dawn)" twilight="var(--g-sky-twilight)" />
        {glow && (
          <div className={styles.glow}>
            <Layers dawn="var(--g-glow-dawn)" twilight="var(--g-glow-twilight)" />
          </div>
        )}
        <div className={styles.sun}>
          <Layers {...SUN} />
        </div>
      </div>
      <div className={styles.ground}>
        <Layers dawn="var(--g-ground-dawn)" twilight="var(--g-ground-twilight)" />
        <div className={styles.sun} aria-hidden="true">
          <Layers {...SUN} />
        </div>
      </div>
    </>
  )
}

interface SunFrameProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>
}

/**
 * A small framed horizon (the picture on a product card, gallery, film poster…).
 * Set --k0 on it (or a parent) to say how far the sun has sunk, e.g. style={{ '--k0': '40%' }}.
 * Children (a photo, a label) sit on top.
 */
export function SunFrame({ className, children, ref, ...rest }: SunFrameProps) {
  return (
    <div ref={ref} className={className ? `${styles.frame} ${className}` : styles.frame} {...rest}>
      <Horizon glow={false} />
      {children}
    </div>
  )
}
