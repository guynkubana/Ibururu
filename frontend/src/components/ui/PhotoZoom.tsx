import { useEffect, useImperativeHandle, useRef, useState, type MouseEvent, type Ref } from 'react'
import styles from './PhotoZoom.module.css'

/** the polaroid takes this long to lift off and grow (matches the CSS transition) */
const LIFT_MS = 700
const RETURN_MS = 820
/** the magnified polaroid fills at most this share of the screen */
const MAX_HEIGHT_SHARE = 0.8
const MAX_WIDTH_SHARE = 0.9

export interface PhotoZoomHandle {
  /** magnify a polaroid (its data-r attribute holds its tilt) */
  open: (polaroid: HTMLElement) => void
}

interface PhotoZoomProps {
  ref?: Ref<PhotoZoomHandle>
  /** tells the album when a photo is magnified (so the arrow keys don't turn pages) */
  onZoomChange: (zoomed: boolean) => void
}

/** The magnified view: the polaroid lifts off the page, straightens and grows; the x puts it back. */
export function PhotoZoom({ ref, onZoomChange }: PhotoZoomProps) {
  const [on, setOn] = useState(false)
  const [closable, setClosable] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const layerRef = useRef<HTMLDivElement>(null)
  const cloneRef = useRef<HTMLDivElement | null>(null)
  const sourceRef = useRef<HTMLElement | null>(null)
  const startTransform = useRef('')
  const busy = useRef(false)
  const timers = useRef<number[]>([])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((id) => window.clearTimeout(id))
  }, [])

  const setZoom = (value: boolean) => {
    setZoomed(value)
    onZoomChange(value)
  }

  useImperativeHandle(ref, () => ({
    open(polaroid: HTMLElement) {
      const layer = layerRef.current
      if (busy.current || cloneRef.current || !layer) return
      busy.current = true
      sourceRef.current = polaroid

      const stage = layer.getBoundingClientRect()
      const rect = polaroid.getBoundingClientRect()
      const width = polaroid.offsetWidth
      const height = polaroid.offsetHeight
      const cx = rect.left - stage.left + rect.width / 2
      const cy = rect.top - stage.top + rect.height / 2
      const rotation = Number(polaroid.dataset.r) || 0

      const clone = document.createElement('div')
      clone.className = `${polaroid.className} ${styles.zoomed}`
      clone.innerHTML = polaroid.innerHTML
      startTransform.current = `translate(0px,0px) rotate(${rotation}deg) scale(1)`
      clone.style.cssText = `left:${cx - width / 2}px;top:${cy - height / 2}px;width:${width}px;height:${height}px;transform:${startTransform.current}`
      layer.appendChild(clone)
      cloneRef.current = clone
      polaroid.style.visibility = 'hidden'

      const scale = Math.min((stage.height * MAX_HEIGHT_SHARE) / height, (stage.width * MAX_WIDTH_SHARE) / width)
      clone.getBoundingClientRect() // start the move from here
      setOn(true)
      setZoom(true)
      clone.style.transform = `translate(${stage.width / 2 - cx}px,${stage.height / 2 - cy}px) rotate(0deg) scale(${scale})`

      later(() => {
        setClosable(true)
        busy.current = false
      }, LIFT_MS)
    },
  }))

  const close = () => {
    const clone = cloneRef.current
    if (!clone || busy.current) return
    busy.current = true
    setClosable(false)
    setOn(false)
    clone.style.transform = startTransform.current
    later(() => {
      clone.remove()
      if (sourceRef.current) sourceRef.current.style.visibility = ''
      cloneRef.current = null
      sourceRef.current = null
      busy.current = false
      setZoom(false)
    }, RETURN_MS)
  }

  useEffect(() => {
    if (!zoomed) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  const closeOnBackground = (event: MouseEvent) => {
    if (event.target === event.currentTarget) close()
  }

  const className = [styles.layer, on && styles.on, closable && styles.closable].filter(Boolean).join(' ')

  return (
    <div ref={layerRef} className={className} onClick={closeOnBackground}>
      <div className={styles.backdrop} onClick={close} />
      <button type="button" className={styles.close} aria-label="Close" onClick={close}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </div>
  )
}
