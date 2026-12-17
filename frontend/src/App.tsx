import { useCallback, useState } from 'react'
import { Header } from './components/layout/Header'
import { Menu } from './components/layout/Menu'
import { Scene } from './components/layout/Scene'
import { Holding } from './components/sections/Holding'
import { useDropGate } from './hooks/useDropGate'
import { useHashRoute } from './hooks/useHashRoute'
import { useIntro } from './hooks/useIntro'
import { useSeason } from './hooks/useSeason'

/*
  The app shell: reads the state (season, drop gate, page, intro) and places
  each part of the page. Sections still to come: shop, checkout, film,
  lookbook, policies, contact.
*/
function App() {
  const { toggle: toggleSeason } = useSeason()
  const { live, unlock } = useDropGate()
  const { view } = useHashRoute(live)
  const { intro, play: playIntro } = useIntro()
  const [passwordOpen, setPasswordOpen] = useState(false)

  const hold = !live
  const sub = view !== 'home'

  const tryUnlock = useCallback(
    (password: string) => {
      if (!unlock(password)) return false
      setPasswordOpen(false)
      playIntro()
      return true
    },
    [unlock, playIntro],
  )

  const closePassword = useCallback(() => setPasswordOpen(false), [])

  return (
    <Scene view={view} hold={hold}>
      <Header
        sub={sub}
        showWordmark={!sub && !hold}
        showPolicies={!(hold && view === 'home')}
        intro={intro}
        inert={passwordOpen}
        onToggleSeason={toggleSeason}
      />

      {hold && (
        <Holding
          hidden={view === 'policies'}
          dialogOpen={passwordOpen}
          onOpenDialog={() => setPasswordOpen(true)}
          onCloseDialog={closePassword}
          onUnlock={tryUnlock}
          onToggleSeason={toggleSeason}
        />
      )}

      {!hold && !sub && <Menu intro={intro} />}
    </Scene>
  )
}

export default App
