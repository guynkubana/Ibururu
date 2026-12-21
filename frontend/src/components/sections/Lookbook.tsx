import { useEffect, useMemo, useRef, useState } from 'react'
import { placePolaroids, useAlbum } from '../../hooks/useAlbum'
import type { StoreStatus } from '../../hooks/useStoreData'
import type { StoreProduct } from '../../types/api'
import type { LookbookPhoto } from '../../types/media'
import type { AlbumPage } from '../../utils/albumPages'
import { BinderRings, Holes } from '../ui/BinderRings'
import { Button } from '../ui/Button'
import { PhotoZoom, type PhotoZoomHandle } from '../ui/PhotoZoom'
import { Polaroid } from '../ui/Polaroid'
import styles from './Lookbook.module.css'

const TEXT = {
  page: 'Lookbook',
  previous: 'Previous page',
  next: 'Next page',
  failed: 'The shop couldn’t load.',
  retry: 'try again',
  empty: 'New pieces soon.',
}

interface FaceProps {
  page: AlbumPage
  /** the back of a leaf: shown on the left once turned, everything mirrored */
  onBack: boolean
  onOpenPhoto: (polaroid: HTMLElement) => void
}

/** One side of a leaf: a cover, a blank page, or a page of polaroids. */
function Face({ page, onBack, onOpenPhoto }: FaceProps) {
  const side = onBack ? `${styles.face} ${styles.back} ${styles.left}` : `${styles.face} ${styles.right}`
  const holesSide = onBack ? 'left' : 'right'

  if (page.kind === 'cover' || page.kind === 'backCover') {
    return (
      <div className={`${side} ${styles.cover}`}>
        <Holes side={holesSide} cover />
        {page.kind === 'cover' && <i className={styles.logo} />}
      </div>
    )
  }

  return (
    <div className={`${side} ${styles.paper}`}>
      <Holes side={holesSide} />
      {page.kind === 'photos' &&
        placePolaroids(page, onBack).map((placed, i) => <Polaroid key={i} placed={placed} onOpen={onOpenPhoto} />)}
    </div>
  )
}

interface LookbookProps {
  /** the pieces from Mugikari, for sale and gallery */
  products: readonly StoreProduct[]
  status: StoreStatus
  onRetry: () => void
}

/** The lookbook page: the album of pieces, or a short message when there are none to show. */
export function Lookbook({ products, status, onRetry }: LookbookProps) {
  const photos = useMemo<LookbookPhoto[]>(
    () => products.map(({ images, sunk, name }) => ({ src: images?.[0] ?? '', sunk, name })),
    [products],
  )

  if (photos.length > 0) return <Album photos={photos} />

  // while loading the page stays quiet, like the shop
  return (
    <section className={styles.page} id="lookbook" aria-label={TEXT.page}>
      {status !== 'loading' && (
        <div className={styles.notice} role="status">
          <p>{status === 'error' ? TEXT.failed : TEXT.empty}</p>
          {status === 'error' && <Button onClick={onRetry}>{TEXT.retry}</Button>}
        </div>
      )}
    </section>
  )
}

/** A ring-bound album that opens; click a page or use the arrows to turn it. */
function Album({ photos }: { photos: readonly LookbookPhoto[] }) {
  const { leaves, total, current, go, zIndexOf, stage } = useAlbum(photos)
  const zoomRef = useRef<PhotoZoomHandle>(null)
  const [zoomed, setZoomed] = useState(false)

  // arrow keys turn the pages (not while a photo is magnified)
  useEffect(() => {
    if (zoomed) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') go(current + 1)
      if (event.key === 'ArrowLeft') go(current - 1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [zoomed, go, current])

  const openPhoto = (polaroid: HTMLElement) => zoomRef.current?.open(polaroid)

  /** clicking the open right-hand page turns forward, the left-hand page turns back */
  const turnFrom = (leaf: number) => {
    if (leaf === current) go(current + 1)
    else if (leaf === current - 1) go(current - 1)
  }

  return (
    <>
      <section className={styles.page} id="lookbook" aria-label={TEXT.page}>
        <div className={styles.album} data-stage={stage}>
          <div className={styles.shadow} />
          <div className={styles.book}>
            {leaves.map((leaf, i) => (
              <div
                key={i}
                className={i < current ? `${styles.leaf} ${styles.turned}` : styles.leaf}
                style={{ zIndex: zIndexOf(i) }}
                onClick={() => turnFrom(i)}
              >
                <Face page={leaf.front} onBack={false} onOpenPhoto={openPhoto} />
                <Face page={leaf.back} onBack onOpenPhoto={openPhoto} />
              </div>
            ))}
            <BinderRings stage={stage} />
          </div>
        </div>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.turn}
            aria-label={TEXT.previous}
            aria-disabled={current === 0}
            onClick={() => go(current - 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 4l-8 8 8 8" />
            </svg>
          </button>
          <button
            type="button"
            className={styles.turn}
            aria-label={TEXT.next}
            aria-disabled={current === total}
            onClick={() => go(current + 1)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 4l8 8-8 8" />
            </svg>
          </button>
        </div>
      </section>
      <PhotoZoom ref={zoomRef} onZoomChange={setZoomed} />
    </>
  )
}
