import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
  type TouchEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { colorAvailable, stockOf } from '../../api/mappers'
import type { AddResult } from '../../hooks/useCart'
import type { StoreProduct } from '../../types/api'
import { formatRwf } from '../../utils/format'
import { Button } from './Button'
import { SunFrame } from './Horizon'
import styles from './ProductView.module.css'

const TEXT = {
  dialog: 'Piece',
  close: 'Close',
  previous: 'Previous picture',
  next: 'Next picture',
  picture: (n: number) => `Picture ${n}`,
  pictureAlt: (name: string, n: number, total: number) => `${name}, picture ${n} of ${total}`,
  color: 'color',
  size: 'size',
  add: 'add to cart',
  chooseSize: 'choose a size',
  soldOut: 'sold out',
  added: 'added to your cart',
  viewOnly: 'view only',
  /** read out for a crossed-out size or a faded colour */
  gone: (name: string) => `${name}, sold out`,
  limit: 'That’s all we have in that size.',
  limitOneSize: 'That’s all we have.',
}

/** how long the picture takes to fly between the card and the view (matches the CSS transition) */
const FLIGHT_MS = 820
/** after "add to cart": the view stays this long so "added to your cart" can be read */
const ADDED_READ_MS = 1400
/** then the picture flies back, and the cart opens after this */
const OPEN_CART_DELAY_MS = 950
/** a sideways swipe longer than this changes the picture */
const SWIPE_MIN_PX = 40

/** the sun's position: resting where the data says, or risen when the piece is being looked at */
const SUN_RESTING = 'var(--k0)'
const SUN_RISEN = 'calc(var(--k0) * .3)'

/** sample sun frames for pieces without photos */
const MAX_SUNK = 130
const SAMPLE_PIVOT = 65
const SAMPLE_STEP = 45

interface Slide {
  src?: string
  sunk: number
}

/** The photos of a piece, or three sample frames of its sun when it has none. */
function slidesOf(product: StoreProduct): Slide[] {
  if (product.images?.length) return product.images.map((src) => ({ src, sunk: product.sunk }))
  const k = product.sunk
  const other = Math.max(0, Math.min(MAX_SUNK, k >= SAMPLE_PIVOT ? k - SAMPLE_STEP : k + SAMPLE_STEP))
  return [k, other, Math.round((k + other) / 2)].map((sunk) => ({ sunk }))
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

function boxOf(element: Element, origin: DOMRect): Box {
  const rect = element.getBoundingClientRect()
  return { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height }
}

function place(element: HTMLElement, box: Box) {
  element.style.left = `${box.left}px`
  element.style.top = `${box.top}px`
  element.style.width = `${box.width}px`
  element.style.height = `${box.height}px`
}

export interface ProductViewHandle {
  /** open a piece; `picture` is the card picture the zoom starts from */
  open: (product: StoreProduct, picture: HTMLElement) => void
}

interface ProductViewProps {
  ref?: Ref<ProductViewHandle>
  onAdd: (product: StoreProduct, size: string, color: string) => AddResult
  onOpenCart: () => void
}

/** The piece view: the picture grows out of its card, then the details and options fade in. */
export function ProductView({ ref, onAdd, onOpenCart }: ProductViewProps) {
  const [product, setProduct] = useState<StoreProduct | null>(null)
  const [on, setOn] = useState(false)
  const [slide, setSlide] = useState(0)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [message, setMessage] = useState('')
  const [pictureHidden, setPictureHidden] = useState(false)
  const [pictureSun, setPictureSun] = useState(SUN_RESTING)

  const viewRef = useRef<HTMLDivElement>(null)
  const pictureRef = useRef<HTMLDivElement>(null)
  const sourceRef = useRef<HTMLElement | null>(null)
  const busy = useRef(false)
  const pendingOpen = useRef(false)
  const touchStartX = useRef<number | null>(null)
  const timers = useRef<number[]>([])
  /** changes on every add and every open: a pending "close after adding" only runs if it still matches */
  const addToken = useRef(0)
  const adding = useRef(false)

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((id) => window.clearTimeout(id))
  }, [])

  /** a copy of a picture that flies between two places above everything */
  const makeFlight = (from: HTMLElement, frameClass: string, product: StoreProduct) => {
    const flight = document.createElement('div')
    flight.className = `${frameClass} ${styles.flight}`
    flight.innerHTML = from.innerHTML
    flight.querySelectorAll('[data-overlay]').forEach((node) => node.remove())
    flight.style.setProperty('--k0', `${product.sunk}%`)
    return flight
  }

  const open = useCallback(
    (next: StoreProduct, picture: HTMLElement) => {
      if (busy.current || product) return
      busy.current = true
      addToken.current++
      adding.current = false
      sourceRef.current = picture
      pictureRef.current?.classList.remove(styles.fade)
      setProduct(next)
      setSlide(0)
      setSize('')
      // start on the first colour that still has something left
      setColor((next.colors.find((c) => colorAvailable(next, c.name)) ?? next.colors[0])?.name ?? '')
      setMessage('')
      setPictureHidden(true)
      setPictureSun(SUN_RESTING)
      setOn(true)
      pendingOpen.current = true
    },
    [product],
  )

  useImperativeHandle(ref, () => ({ open }), [open])

  // opening: once the view has rendered the piece, fly its picture from the card into place
  useLayoutEffect(() => {
    const view = viewRef.current
    const picture = pictureRef.current
    const source = sourceRef.current
    if (!pendingOpen.current || !view || !picture || !source || !product) return
    pendingOpen.current = false

    const origin = view.getBoundingClientRect()
    const flight = makeFlight(source, source.className, product)
    place(flight, boxOf(source, origin))
    view.parentElement?.appendChild(flight)
    source.style.visibility = 'hidden'
    flight.getBoundingClientRect() // start the move from here
    place(flight, boxOf(picture, origin))
    flight.style.setProperty('--k', product.soldOut ? SUN_RESTING : SUN_RISEN)

    later(() => {
      setPictureHidden(false)
      flight.remove()
      if (!product.soldOut) setPictureSun(SUN_RISEN)
      busy.current = false
    }, FLIGHT_MS)
  })

  const close = useCallback(() => {
    const view = viewRef.current
    const picture = pictureRef.current
    const source = sourceRef.current
    if (busy.current || !product || !view || !picture || !source) return
    busy.current = true
    if (slide !== 0) flushSync(() => setSlide(0))

    const origin = view.getBoundingClientRect()
    const frameClass = picture.className.replace(styles.fade, '').trim()
    const flight = makeFlight(picture, frameClass, product)
    flight.style.setProperty('--k', product.soldOut ? SUN_RESTING : SUN_RISEN)
    place(flight, boxOf(picture, origin))
    view.parentElement?.appendChild(flight)
    setPictureHidden(true)
    setOn(false)
    flight.getBoundingClientRect()
    place(flight, boxOf(source, origin))
    flight.style.setProperty('--k', SUN_RESTING)

    later(() => {
      source.style.visibility = ''
      flight.remove()
      sourceRef.current = null
      setProduct(null)
      busy.current = false
    }, FLIGHT_MS)
  }, [product, slide])

  const slides = product ? slidesOf(product) : []
  const multi = slides.length > 1

  const goTo = useCallback(
    (index: number) => {
      if (busy.current || !product || slides.length < 2) return
      flushSync(() => setSlide((index + slides.length) % slides.length))
      const picture = pictureRef.current
      if (picture) {
        picture.classList.remove(styles.fade)
        picture.getBoundingClientRect()
        picture.classList.add(styles.fade)
      }
    },
    [product, slides.length],
  )

  // keyboard: arrows change the picture, Escape closes
  useEffect(() => {
    if (!product) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        goTo(slide + (event.key === 'ArrowRight' ? 1 : -1))
      } else if (event.key === 'Escape') {
        close()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [product, slide, goTo, close])

  const onTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.touches[0].clientX
  }

  const onTouchEnd = (event: TouchEvent) => {
    if (touchStartX.current === null) return
    const distance = event.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(distance) > SWIPE_MIN_PX) goTo(slide + (distance < 0 ? 1 : -1))
  }

  const needsSize = !!product && product.sizes.length > 0 && !size
  // the chosen size in the chosen colour (or the piece itself when it has no options) is gone
  const choiceGone = !!product && !needsSize && stockOf(product, size, color) <= 0
  const addDisabled = !product || !!product.soldOut || needsSize || choiceGone
  const addLabel = product?.soldOut || choiceGone ? TEXT.soldOut : needsSize ? TEXT.chooseSize : TEXT.add

  /** a size that is gone in the chosen colour */
  const sizeGone = (s: string) => !!product && stockOf(product, s, color) <= 0

  const chooseColor = (name: string) => {
    setColor(name)
    setMessage('')
    // a chosen size that this colour doesn't have any more is let go
    if (product && size && stockOf(product, size, name) <= 0) setSize('')
  }

  const chooseSize = (s: string) => {
    if (sizeGone(s)) return
    setSize(s)
    setMessage('')
  }

  // the newest close, for the timer below (it would otherwise use the close from when it was set)
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  })

  const add = () => {
    if (addDisabled || busy.current || adding.current || !product) return
    const result = onAdd(product, size, color)
    if (result !== 'added') {
      setMessage(result === 'limit' ? (size ? TEXT.limit : TEXT.limitOneSize) : TEXT.soldOut)
      return
    }
    setMessage(TEXT.added)
    // let the message be read, then fly back and open the cart (unless the view was closed meanwhile)
    adding.current = true
    const token = ++addToken.current
    later(() => {
      adding.current = false
      if (token !== addToken.current) return
      closeRef.current()
      later(onOpenCart, OPEN_CART_DELAY_MS)
    }, ADDED_READ_MS)
  }

  const current = slides[slide]

  return (
    <div
      ref={viewRef}
      className={on ? `${styles.view} ${styles.on}` : styles.view}
      role="dialog"
      aria-modal="true"
      aria-label={TEXT.dialog}
    >
      <div className={styles.backdrop} onClick={close} />
      <button type="button" className={styles.close} aria-label={TEXT.close} onClick={close}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>

      {product && current && (
        <div className={styles.inner}>
          <div className={multi ? `${styles.gallery} ${styles.multi}` : styles.gallery}>
            <div className={styles.wrap}>
              <SunFrame
                ref={pictureRef}
                className={styles.picture}
                style={
                  {
                    '--k0': `${current.sunk}%`,
                    '--k': pictureSun,
                    visibility: pictureHidden ? 'hidden' : undefined,
                  } as CSSProperties
                }
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                {current.src && (
                  <img
                    src={current.src}
                    alt={TEXT.pictureAlt(product.name, slide + 1, slides.length)}
                    draggable={false}
                  />
                )}
              </SunFrame>
              <button
                type="button"
                className={`${styles.arrow} ${styles.previous}`}
                aria-label={TEXT.previous}
                onClick={() => goTo(slide - 1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 4l-8 8 8 8" />
                </svg>
              </button>
              <button
                type="button"
                className={`${styles.arrow} ${styles.next}`}
                aria-label={TEXT.next}
                onClick={() => goTo(slide + 1)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 4l8 8-8 8" />
                </svg>
              </button>
            </div>
            <div className={styles.thumbs}>
              {multi &&
                slides.map((s, index) => (
                  <button
                    key={index}
                    type="button"
                    className={styles.thumb}
                    aria-label={TEXT.picture(index + 1)}
                    aria-pressed={index === slide}
                    onClick={() => goTo(index)}
                  >
                    {s.src ? (
                      <img src={s.src} alt="" draggable={false} />
                    ) : (
                      <SunFrame
                        className={styles.thumbPicture}
                        style={{ '--k0': `${s.sunk}%` } as CSSProperties}
                      />
                    )}
                  </button>
                ))}
            </div>
          </div>

          <div className={styles.info}>
            <h2 className={styles.name}>{product.name}</h2>
            {product.forSale && <div className={styles.price}>{formatRwf(product.price)}</div>}
            <p className={styles.description}>{product.description}</p>

            {product.forSale && product.colors.length > 0 && (
              <div>
                <div className={styles.label}>{TEXT.color}</div>
                <div className={styles.choices}>
                  {product.colors.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      className={styles.swatch}
                      style={{ '--c': c.hex } as CSSProperties}
                      aria-label={colorAvailable(product, c.name) ? c.name : TEXT.gone(c.name)}
                      aria-pressed={c.name === color}
                      data-gone={colorAvailable(product, c.name) ? undefined : ''}
                      onClick={() => chooseColor(c.name)}
                    />
                  ))}
                  <span className={styles.swatchName}>{color}</span>
                </div>
              </div>
            )}

            {product.forSale && product.sizes.length > 0 && (
              <div>
                <div className={styles.label}>{TEXT.size}</div>
                <div className={styles.choices}>
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={styles.size}
                      aria-pressed={s === size}
                      aria-disabled={sizeGone(s) ? 'true' : undefined}
                      aria-label={sizeGone(s) ? TEXT.gone(s) : undefined}
                      onClick={() => chooseSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.forSale ? (
              <Button aria-disabled={addDisabled ? 'true' : 'false'} onClick={add}>
                <span>{addLabel}</span>
              </Button>
            ) : (
              <div className={`${styles.viewOnly} voice`}>{TEXT.viewOnly}</div>
            )}
            <div className={styles.message} role="status">
              {message}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
