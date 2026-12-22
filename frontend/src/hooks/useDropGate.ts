import { useCallback, useEffect, useState } from 'react'
import { drop, storageKeys, timing } from '../config/site'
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
  /** Coming Soon Mode is off */
  open: boolean
}

/**
 * The drop gate. The full site shows when the owner has turned Coming Soon Mode off
 * in Mugikari, or when this browser session typed the right password on the holding page.
 *
 * When Mugikari can't be reached, VITE_DROP_LIVE decides.
 * `decided` stays false for a moment while Mugikari answers, so neither the
 * holding page nor the site flashes up by mistake.
 */
export function useDropGate(store: StoreState) {
  const [unlocked, setUnlocked] = useState(readUnlocked)
  const [waited, setWaited] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setWaited(true), timing.gateWaitMs)
    return () => window.clearTimeout(id)
  }, [])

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

  const open = store.hasData ? store.open : drop.live
  const decided = unlocked || store.hasData || store.status === 'error' || waited

  // on Vercel the server already decided: this page is only sent to visitors allowed in
  if (drop.serverGate) return { live: true, decided: true, unlock }
  return { live: open || unlocked, decided, unlock }
}
