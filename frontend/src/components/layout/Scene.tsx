import type { ReactNode } from 'react'
import type { View } from '../../hooks/useHashRoute'
import { Horizon, Layers } from '../ui/Horizon'
import styles from './Scene.module.css'

/** Pages that sit on the plain sky backdrop instead of the big horizon. */
const BACKDROP_VIEWS: readonly View[] = ['shop', 'film', 'lookbook', 'checkout', 'order', 'policies']

interface SceneProps {
  view: View
  /** true = holding page (site not live) */
  hold: boolean
  children: ReactNode
}

/**
 * The stage everything sits on: one full-screen frame with film grain on top.
 * Home shows the big horizon; most sub-pages show a plain sky backdrop.
 * The data- attributes mirror the state, which helps when inspecting in dev tools.
 */
export function Scene({ view, hold, children }: SceneProps) {
  const sub = view !== 'home'

  return (
    <main
      className={styles.scene}
      data-view={view}
      data-hold={hold ? '' : undefined}
      data-sub={sub ? '' : undefined}
    >
      {!sub && <Horizon />}
      {BACKDROP_VIEWS.includes(view) && (
        <div className={styles.backdrop} aria-hidden="true">
          <Layers dawn="var(--g-sky-dawn)" twilight="var(--g-sky-twilight)" />
        </div>
      )}
      {children}
    </main>
  )
}
