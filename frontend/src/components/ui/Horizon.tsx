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

/** The big horizon behind the home and holding pages: sky, glowing sun, ground with its reflection. */
export function Horizon() {
  return (
    <>
      <div className={styles.sky}>
        <Layers dawn="var(--g-sky-dawn)" twilight="var(--g-sky-twilight)" />
        <div className={styles.glow}>
          <Layers dawn="var(--g-glow-dawn)" twilight="var(--g-glow-twilight)" />
        </div>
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
