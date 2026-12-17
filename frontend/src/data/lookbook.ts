import type { LookbookPhoto, PolaroidSpot } from '../types/media'

/*
  THE LOOKBOOK: a ring-bound album, three polaroids to a page.
  Add or remove photos freely. Put images in public/lookbook/ and set src to '/lookbook/name.jpg'.
  src '' = placeholder sun, `sunk` = how far that placeholder sun has sunk.
*/
export const photos: readonly LookbookPhoto[] = [
  30, 70, 10, 100, 45, 0, 85, 20, 60, 120, 35, 5, 75, 55, 110, 15, 90, 40,
].map((sunk) => ({ src: '', sunk }))

export const PHOTOS_PER_PAGE = 3

/** Polaroid width as a % of the page width (all polaroids are the same size). */
export const POLAROID_WIDTH = 33

/** Free space kept clear on each page, as a share of the page width. */
export const SAFE_AREA = {
  /** outer edge, top and bottom */
  edge: 0.07,
  /** spine side (holes and coils) */
  spine: 0.16,
}

/** Page layouts, used in turn: where each of the three polaroids sits, and its tilt. */
export const PAGE_LAYOUTS: readonly (readonly PolaroidSpot[])[] = [
  [{ u: 0, v: 0, r: -5 }, { u: 1, v: 0.5, r: 4 }, { u: 0.1, v: 1, r: -3 }],
  [{ u: 1, v: 0, r: 5 }, { u: 0.1, v: 0.5, r: -6 }, { u: 0.9, v: 1, r: 3 }],
  [{ u: 0.05, v: 0.05, r: -7 }, { u: 0.95, v: 0.3, r: 4 }, { u: 0.55, v: 1, r: -2 }],
  [{ u: 0.6, v: 0, r: 3 }, { u: 0, v: 0.62, r: -5 }, { u: 1, v: 0.8, r: 7 }],
]
