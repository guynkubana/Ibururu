import { useState, type CSSProperties } from 'react'
import { films } from '../../data/film'
import { SunFrame } from '../ui/Horizon'
import styles from './Film.module.css'

/** The film page: videos in a horizontal row. Each shows a sun poster until played; one plays at a time. */
export function Film() {
  const [playing, setPlaying] = useState<number | null>(null)

  return (
    <section className={styles.page} id="film" aria-label="Film">
      <div className={styles.row}>
        {films.map((film, i) =>
          playing === i ? (
            <div className={`${styles.video} ${styles.playing}`} key={i}>
              <video controls autoPlay playsInline src={film.src} />
            </div>
          ) : (
            <SunFrame key={i} className={styles.video} style={{ '--k0': `${film.sunk}%` } as CSSProperties}>
              <button
                type="button"
                className={styles.play}
                aria-label="Play video"
                onClick={() => film.src && setPlaying(i)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              </button>
            </SunFrame>
          ),
        )}
      </div>
    </section>
  )
}
