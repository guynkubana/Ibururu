import { useCallback, useState } from 'react'
import { Header } from './components/layout/Header'
import { Scene } from './components/layout/Scene'
import { Holding } from './components/sections/Holding'
import { Policies } from './components/sections/Policies'
import { checkout } from './config/site'
import { useHashRoute } from './hooks/useHashRoute'
import { useSeason } from './hooks/useSeason'
import { useStoreData } from './hooks/useStoreData'

/** Sends the password to Vercel; a right one comes back with the pass cookie. */
async function unlockOnServer(password: string): Promise<boolean> {
  try {
    const response = await fetch('/api/unlock', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    return response.ok
  } catch {
    return false
  }
}

/**
 * The holding page as its own small app, with the policies. It holds none of the
 * shop's code. The right password reloads the page, and Vercel then sends the site.
 */
function HoldingApp() {
  const { toggle: toggleSeason } = useSeason()
  const storeData = useStoreData()
  const { view, hash } = useHashRoute(false, true)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const shippingFee = storeData.store?.defaultShippingFee ?? checkout.shippingRwf

  const unlock = useCallback(async (password: string) => {
    if (!(await unlockOnServer(password))) return false
    window.location.replace('/')
    return true
  }, [])
  const closePassword = useCallback(() => setPasswordOpen(false), [])

  return (
    <Scene view={view} hold>
      {view === 'policies' && <Policies hash={hash} shippingFee={shippingFee} />}
      <Header
        sub={view !== 'home'}
        showWordmark={false}
        showPolicies={view !== 'home'}
        intro={false}
        inert={passwordOpen}
        onToggleSeason={toggleSeason}
      />
      <Holding
        hidden={view === 'policies'}
        dialogOpen={passwordOpen}
        onOpenDialog={() => setPasswordOpen(true)}
        onCloseDialog={closePassword}
        onUnlock={unlock}
        onToggleSeason={toggleSeason}
      />
    </Scene>
  )
}

export default HoldingApp
