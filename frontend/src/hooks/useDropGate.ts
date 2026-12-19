import { useCallback, useState } from 'react'
import { drop, storageKeys } from '../config/site'
import { checkPassword } from '../utils/passwordHash'

function readUnlocked(): boolean {
  try {
    return sessionStorage.getItem(storageKeys.unlocked) === 'true'
  } catch {
    return false
  }
}

/**
 * The drop gate: the full site shows when the drop is live, or when this
 * browser session typed the right password on the holding page.
 */
export function useDropGate() {
  const [unlocked, setUnlocked] = useState(readUnlocked)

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

  return { live: drop.live || unlocked, unlock }
}
