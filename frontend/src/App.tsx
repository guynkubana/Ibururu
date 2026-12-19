import { useCallback, useState } from 'react'
import { Header } from './components/layout/Header'
import { Menu } from './components/layout/Menu'
import { Scene } from './components/layout/Scene'
import { Checkout } from './components/sections/Checkout'
import { Contact } from './components/sections/Contact'
import { Film } from './components/sections/Film'
import { Holding } from './components/sections/Holding'
import { Lookbook } from './components/sections/Lookbook'
import { Policies } from './components/sections/Policies'
import { Shop } from './components/sections/Shop'
import { CartButton } from './components/ui/CartButton'
import { CartDrawer } from './components/ui/CartDrawer'
import { useCart } from './hooks/useCart'
import { useDropGate } from './hooks/useDropGate'
import { useHashRoute } from './hooks/useHashRoute'
import { useIntro } from './hooks/useIntro'
import { useSeason } from './hooks/useSeason'

/*
  The app shell: reads the state (season, drop gate, page, intro, cart) and
  places each part of the page.
*/
function App() {
  const { toggle: toggleSeason } = useSeason()
  const { live, unlock } = useDropGate()
  const { view, hash } = useHashRoute(live)
  const { intro, play: playIntro } = useIntro()
  const cart = useCart()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  // going to another page closes the cart
  const [lastHash, setLastHash] = useState(hash)
  if (hash !== lastHash) {
    setLastHash(hash)
    setCartOpen(false)
  }

  const hold = !live
  const sub = view !== 'home'
  // the cart button: always on the shop page, elsewhere only when the cart has something in it
  const showCartButton = live && (view === 'shop' || cart.count > 0)

  const tryUnlock = useCallback(
    async (password: string) => {
      if (!(await unlock(password))) return false
      setPasswordOpen(false)
      playIntro()
      return true
    },
    [unlock, playIntro],
  )

  const closePassword = useCallback(() => setPasswordOpen(false), [])
  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  return (
    <Scene view={view} hold={hold}>
      {live && view === 'contact' && <Contact />}
      {live && view === 'shop' && <Shop onAdd={cart.add} onOpenCart={openCart} />}
      {live && view === 'film' && <Film />}
      {live && view === 'lookbook' && <Lookbook />}
      {live && view === 'checkout' && (
        <Checkout items={cart.items} subtotal={cart.subtotal} onEditCart={openCart} />
      )}
      {/* the policies are reachable before the drop too */}
      {view === 'policies' && <Policies hash={hash} />}

      <Header
        sub={sub}
        showWordmark={!sub && !hold}
        showPolicies={!(hold && view === 'home')}
        intro={intro}
        inert={passwordOpen}
        onToggleSeason={toggleSeason}
        cartButton={showCartButton && <CartButton count={cart.count} onOpen={openCart} />}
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

      {live && (
        <CartDrawer
          open={cartOpen}
          items={cart.items}
          count={cart.count}
          subtotal={cart.subtotal}
          onClose={closeCart}
          onChange={cart.change}
          onRemove={cart.remove}
        />
      )}
    </Scene>
  )
}

export default App
