import { useRef } from 'react'
import type { AddResult } from '../../hooks/useCart'
import type { StoreStatus } from '../../hooks/useStoreData'
import type { StoreProduct } from '../../types/api'
import { Button } from '../ui/Button'
import { ProductCard } from '../ui/ProductCard'
import { ProductView, type ProductViewHandle } from '../ui/ProductView'
import styles from './Shop.module.css'

const TEXT = {
  failed: 'The shop couldn’t load.',
  retry: 'try again',
  empty: 'New pieces soon.',
}

interface ShopProps {
  /** the pieces from Mugikari */
  products: readonly StoreProduct[]
  status: StoreStatus
  onRetry: () => void
  onAdd: (product: StoreProduct, size: string, color: string) => AddResult
  onOpenCart: () => void
}

/** The shop page: the grid of pieces (from Mugikari) and the product view. */
export function Shop({ products, status, onRetry, onAdd, onOpenCart }: ShopProps) {
  const viewRef = useRef<ProductViewHandle>(null)

  const openProduct = (product: StoreProduct, picture: HTMLElement) => {
    viewRef.current?.open(product, picture)
  }

  // while loading the page stays quiet; a failed load with nothing to show offers a retry
  const failed = status === 'error' && products.length === 0
  const empty = status === 'ready' && products.length === 0

  return (
    <>
      <section className={styles.page} id="shop" aria-label="Shop">
        {failed && (
          <div className={styles.notice} role="status">
            <p>{TEXT.failed}</p>
            <Button onClick={onRetry}>{TEXT.retry}</Button>
          </div>
        )}
        {empty && (
          <div className={styles.notice} role="status">
            <p>{TEXT.empty}</p>
          </div>
        )}
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onOpen={openProduct} />
          ))}
        </div>
      </section>
      <ProductView ref={viewRef} onAdd={onAdd} onOpenCart={onOpenCart} />
    </>
  )
}
