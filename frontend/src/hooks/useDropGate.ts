import { useCallback, useEffect, useState } from 'react'
import { drop, mugikari, storageKeys, timing } from '../config/site'
import { checkPassword } from '../utils/passwordHash'
import type { StoreStatus } from './useStoreData'

function readUnlocked(): boolean {
  try {
    return sessionStorage.getItem(storageKeys.unlocked) === 'true'
  } catch {
    return false
  }
}

interface StoreState {
  status: StoreStatus
  /** Mugikari has answered at least once */
  hasData: boolean
  /** the store key product is listed */
  open: boolean
}

/**
 * The drop gate. The full site shows when the owner has opened the store in
 * Mugikari (the store key product is listed), or when this browser session typed
 * the right password on the holding page.
 *
 * Without a store key id, or when Mugikari can't be reached, VITE_DROP_LIVE decides.
 * `decided` stays false for a moment while Mugikari answers, so neither the
 * holding page nor the site flashes up by mistake.
 */
export function useDropGate(store: StoreState) {
  const [unlocked, setUnlocked] = useState(readUnlocked)
  const [waited, setWaited] = useState(false)
  const usesKey = mugikari.storeKeyProductId !== ''

  useEffect(() => {
    if (!usesKey) return
    const id = window.setTimeout(() => setWaited(true), timing.gateWaitMs)
    return () => window.clearTimeout(id)
  }, [usesKey])

  /** Resolves true when the password is right (and opens the site). */
  const unlock = useCallback(async (password: string) => {
    if (!(await checkPassword(password, drop.passwordHash))) return false
    setUnlocked(true)
    try {
      sessionStorage.setItem(storageKeys.unlocked, 'true')
    } catch {
      /* storage blocked: stays unlocked for this visit only */
    }
    return true
  }, [])

  const open = usesKey && store.hasData ? store.open : drop.live
  const decided = !usesKey || unlocked || store.hasData || store.status === 'error' || waited

  return { live: open || unlocked, decided, unlock }
}
