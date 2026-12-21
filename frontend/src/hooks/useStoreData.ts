import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getProducts, getStore } from '../api/client'
import { isStoreOpen, toStoreProducts } from '../api/mappers'
import { mugikari } from '../config/site'
import type { ApiProduct, ApiStore } from '../types/api'

export type StoreStatus = 'loading' | 'ready' | 'error'

interface Loaded {
  status: StoreStatus
  store: ApiStore | null
  list: ApiProduct[]
}

/**
 * The store settings and products from Mugikari: loaded when the visit starts,
 * and again (quietly) when `refresh` is called and the last load is over a minute old.
 * On failure the last good data is kept and `retry` tries again.
 */
export function useStoreData() {
  const [loaded, setLoaded] = useState<Loaded>({ status: 'loading', store: null, list: [] })
  const [attempt, setAttempt] = useState(0)
  /** when the last load finished (ms), 0 = never */
  const loadedAt = useRef(0)

  useEffect(() => {
    let cancelled = false
    Promise.all([getStore(), getProducts()])
      .then(([store, list]) => {
        loadedAt.current = Date.now()
        if (!cancelled) setLoaded({ status: 'ready', store, list })
      })
      .catch(() => {
        if (!cancelled) setLoaded((current) => ({ ...current, status: 'error' }))
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback(() => {
    setLoaded((current) => ({ ...current, status: 'loading' }))
    setAttempt((n) => n + 1)
  }, [])

  /** Reloads in the background (the page keeps showing what it has) if the data is over a minute old. */
  const refresh = useCallback(() => {
    if (loadedAt.current === 0 || Date.now() - loadedAt.current < mugikari.refreshAfterMs) return
    loadedAt.current = Date.now()
    setAttempt((n) => n + 1)
  }, [])

  /** The stock has changed (an order, or a refusal): the next `refresh` reloads whatever its age. */
  const expire = useCallback(() => {
    if (loadedAt.current !== 0) loadedAt.current = 1
  }, [])

  const products = useMemo(() => toStoreProducts(loaded.list, mugikari.storeKeyProductId), [loaded.list])

  return {
    status: loaded.status,
    store: loaded.store,
    products,
    /** the owner has opened the site (the store key product is listed) */
    storeOpen: isStoreOpen(loaded.list, mugikari.storeKeyProductId),
    retry,
    refresh,
    expire,
  }
}
