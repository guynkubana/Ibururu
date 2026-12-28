import { useCallback, useEffect, useState } from 'react'
import { Header } from './components/layout/Header'
import { Menu } from './components/layout/Menu'
import { Scene } from './components/layout/Scene'
import { Checkout } from './components/sections/Checkout'
import { Contact } from './components/sections/Contact'
import { Film } from './components/sections/Film'
import { Holding } from './components/sections/Holding'
import { Lookbook } from './components/sections/Lookbook'
import { Order } from './components/sections/Order'
import { Policies } from './components/sections/Policies'
import { Shop } from './components/sections/Shop'
import { CartButton } from './components/ui/CartButton'
import { CartDrawer } from './components/ui/CartDrawer'
import { checkout } from './config/site'
import { useCart } from './hooks/useCart'
import { useDropGate } from './hooks/useDropGate'
import { PAGE_HREFS, useHashRoute } from './hooks/useHashRoute'
import { useIntro } from './hooks/useIntro'
import { useLastOrder } from './hooks/useLastOrder'
import { useSeason } from './hooks/useSeason'
import { useStoreData } from './hooks/useStoreData'
import type { PlacedOrder } from './types/order'

/*
  The app shell: reads the state (season, Mugikari store, drop gate, page, intro,
  cart) and places each part of the page.
*/
function App() {
  const { toggle: toggleSeason } = useSeason()
  const storeData = useStoreData()
  const gate = useDropGate({
    status: storeData.status,
    hasData: storeData.store !== null,
    open: storeData.storeOpen,
  })
  // until the gate has decided, neither the holding page nor the site shows
  const { decided, unlock } = gate
  const live = decided && gate.live
  const { view, hash } = useHashRoute(live, decided)
  const { intro, play: playIntro } = useIntro()
  const cart = useCart(storeData.products, storeData.status === 'ready')
  const { order, save: saveOrder, markPaid } = useLastOrder()
  const shippingFee = storeData.store?.defaultShippingFee ?? checkout.shippingRwf

  // opening the shop, lookbook or checkout fetches fresh stock and delivery fee (if over a minute old)
  const { refresh, expire } = storeData
  useEffect(() => {
    if (view === 'shop' || view === 'lookbook' || view === 'checkout') refresh()
  }, [view, refresh])
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [creditsOpen, setCreditsOpen] = useState(false)

  // going to another page closes the cart and the credits
  const [lastHash, setLastHash] = useState(hash)
  if (hash !== lastHash) {
    setLastHash(hash)
    setCartOpen(false)
    setCreditsOpen(false)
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

  // an order went through: keep it, empty the bag and show how to pay
  const { clear: clearCart } = cart
  const orderPlaced = useCallback(
    (placed: PlacedOrder) => {
      saveOrder(placed)
      clearCart()
      expire()
      window.location.assign(PAGE_HREFS.order)
    },
    [saveOrder, clearCart, expire],
  )

  return (
    <Scene view={view} hold={hold}>
      {live && view === 'contact' && <Contact />}
      {live && view === 'shop' && (
        <Shop
          products={storeData.products}
          status={storeData.status}
          onRetry={storeData.retry}
          onAdd={cart.add}
          onOpenCart={openCart}
        />
      )}
      {live && view === 'film' && <Film />}
      {live && view === 'lookbook' && (
        <Lookbook products={storeData.products} status={storeData.status} onRetry={storeData.retry} />
      )}
      {live && view === 'checkout' && (
        <Checkout
          items={cart.items}
          subtotal={cart.subtotal}
          shippingFee={shippingFee}
          paymentInstructions={storeData.store?.paymentInstructions ?? null}
          onEditCart={openCart}
          onOrderPlaced={orderPlaced}
          onStockChanged={expire}
        />
      )}
      {live && view === 'order' && <Order order={order} onPaymentDone={markPaid} />}
      {/* the policies are reachable before the drop too */}
      {view === 'policies' && <Policies hash={hash} shippingFee={shippingFee} />}

      <Header
        sub={sub}
        showWordmark={!sub}
        showPolicies={decided && !(hold && view === 'home')}
        intro={intro}
        inert={passwordOpen || creditsOpen}
        onToggleSeason={toggleSeason}
        cartButton={showCartButton && <CartButton count={cart.count} onOpen={openCart} />}
      />

      {hold && decided && (
        <Holding
          hidden={view === 'policies'}
          dialogOpen={passwordOpen}
          onOpenDialog={() => setPasswordOpen(true)}
          onCloseDialog={closePassword}
          onUnlock={tryUnlock}
        />
      )}

      {!hold && !sub && <Menu intro={intro} creditsOpen={creditsOpen} onCredits={setCreditsOpen} />}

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
