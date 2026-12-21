import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PAGE_LAYOUTS, POLAROID_WIDTH, SAFE_AREA } from '../data/lookbook'
import type { LookbookPhoto } from '../types/media'
import { buildLeaves, type AlbumPage } from '../utils/albumPages'

/** Where the album is: closed on its cover, open, or closed on its back. */
export type AlbumStage = 'closed' | 'open' | 'end'

/** A polaroid placed on a page, in % of the page. */
export interface PlacedPolaroid {
  photo: LookbookPhoto
  left: number
  top: number
  width: number
  /** tilt in degrees */
  rotation: number
  /** a strip of tape across the top: one photo on every page */
  taped: boolean
}

/** polaroid height / width */
const POLAROID_ASPECT = 1.22
/** page height in page-width units (the page is 4:5) */
const PAGE_ASPECT = 0.8
/** extra room at the top of the page for the tape */
const TAPE_ROOM = 1.2
/** the page turn, a little longer than the CSS transition */
const TURN_MS = 1150
/** the turning leaf stays on top while it moves */
const TURNING_Z = 99

const round2 = (n: number) => +n.toFixed(2)

/**
 * Places the polaroids of a photo page. Each one is tilted, and its tilted outline
 * is measured so it never crosses the safe area (clear edges, and the spine side
 * where the holes and coils are). On the back of a leaf everything is mirrored.
 */
export function placePolaroids(page: Extract<AlbumPage, { kind: 'photos' }>, onBack: boolean): PlacedPolaroid[] {
  const layouts = PAGE_LAYOUTS[page.photos.length]
  const layout = layouts[page.index % layouts.length]
  const w = POLAROID_WIDTH
  const edge = SAFE_AREA.edge * 100
  const x0 = SAFE_AREA.spine * 100
  const x1 = 100 - edge
  const y0 = edge * PAGE_ASPECT + TAPE_ROOM
  const y1 = 100 - edge * PAGE_ASPECT

  return page.photos.map((photo, j) => {
    const spot = layout[j]
    const radians = (Math.abs(spot.r) * Math.PI) / 180
    const cos = Math.cos(radians)
    const sin = Math.sin(radians)
    const boxW = w * cos + POLAROID_ASPECT * w * sin
    const boxH = (POLAROID_ASPECT * w * cos + w * sin) * PAGE_ASPECT
    let cx = x0 + boxW / 2 + spot.u * (x1 - x0 - boxW)
    const cy = y0 + boxH / 2 + spot.v * (y1 - y0 - boxH)
    if (onBack) cx = 100 - cx
    return {
      photo,
      left: round2(cx - w / 2),
      top: round2(cy - (POLAROID_ASPECT * PAGE_ASPECT * w) / 2),
      width: w,
      rotation: onBack ? -spot.r : spot.r,
      taped: j === Math.min(1, page.photos.length - 1), // the second photo, or the only one
    }
  })
}

/** The album: its leaves (as many as the photos need), which one is open, and turning pages. */
export function useAlbum(photos: readonly LookbookPhoto[]) {
  const leaves = useMemo(() => buildLeaves(photos), [photos])
  const total = leaves.length
  const [opened, setOpened] = useState(0)
  // fresh products can make the album thinner
  const current = Math.min(opened, total)
  const [turning, setTurning] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  /** open at leaf n (0 = closed on the cover, total = closed on the back) */
  const go = useCallback(
    (n: number) => {
      if (n < 0 || n > total || n === current) return
      setTurning(n > current ? current : n)
      setOpened(n)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setTurning(null), TURN_MS)
    },
    [current, total],
  )

  /** turned leaves stack up on the left, unturned ones on the right */
  const zIndexOf = (i: number) => (i === turning ? TURNING_Z : i < current ? i : total - i)

  const stage: AlbumStage = current === 0 ? 'closed' : current === total ? 'end' : 'open'

  return { leaves, total, current, go, zIndexOf, stage }
}
