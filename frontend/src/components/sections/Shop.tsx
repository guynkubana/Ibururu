import { useRef } from 'react'
import { products } from '../../data/products'
import type { Product } from '../../types/product'
import { ProductCard } from '../ui/ProductCard'
import { ProductView, type ProductViewHandle } from '../ui/ProductView'
import styles from './Shop.module.css'

interface ShopProps {
  onAdd: (productId: string, size: string, color: string) => void
  onOpenCart: () => void
}

/** The shop page: the grid of pieces (from data/products.ts) and the product view. */
export function Shop({ onAdd, onOpenCart }: ShopProps) {
  const viewRef = useRef<ProductViewHandle>(null)

  const openProduct = (product: Product, picture: HTMLElement) => {
    viewRef.current?.open(product, picture)
  }

  return (
    <>
      <section className={styles.page} id="shop" aria-label="Shop">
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
