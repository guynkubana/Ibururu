import { useCallback, useEffect, useMemo, useState } from 'react'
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
 * The store settings and products from Mugikari, loaded once per visit.
 * On failure the last good data is kept and `retry` tries again.
 */
export function useStoreData() {
  const [loaded, setLoaded] = useState<Loaded>({ status: 'loading', store: null, list: [] })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    Promise.all([getStore(), getProducts()])
      .then(([store, list]) => {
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

  const products = useMemo(() => toStoreProducts(loaded.list, mugikari.storeKeyProductId), [loaded.list])

  return {
    status: loaded.status,
    store: loaded.store,
    products,
    /** the owner has opened the site (the store key product is listed) */
    storeOpen: isStoreOpen(loaded.list, mugikari.storeKeyProductId),
    retry,
  }
}
