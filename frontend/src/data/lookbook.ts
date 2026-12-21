import type { PolaroidSpot } from '../types/media'

/*
  THE LOOKBOOK: a ring-bound album, up to three polaroids to a page.
  The photos are the products in Mugikari (for sale and gallery), one each.
*/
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

/**
 * Page layouts by number of polaroids (1, 2 or 3), used in turn: where each
 * polaroid sits, and its tilt. Left-hand pages are mirrored.
 */
export const PAGE_LAYOUTS: Readonly<Record<number, readonly (readonly PolaroidSpot[])[]>> = {
  1: [[{ u: 0.5, v: 0.5, r: 4 }], [{ u: 0.5, v: 0.5, r: 3 }]],
  2: [
    [{ u: 0.9, v: 0.1, r: 5 }, { u: 0.1, v: 0.9, r: -4 }],
    [{ u: 0.1, v: 0.12, r: -5 }, { u: 0.9, v: 0.88, r: 4 }],
    [{ u: 0.05, v: 0.15, r: -4 }, { u: 0.95, v: 0.85, r: 6 }],
    [{ u: 0.95, v: 0.08, r: 3 }, { u: 0.05, v: 0.92, r: -6 }],
  ],
  3: [
    [{ u: 0, v: 0, r: -5 }, { u: 1, v: 0.5, r: 4 }, { u: 0.1, v: 1, r: -3 }],
    [{ u: 1, v: 0, r: 5 }, { u: 0.1, v: 0.5, r: -6 }, { u: 0.9, v: 1, r: 3 }],
    [{ u: 0.05, v: 0.05, r: -7 }, { u: 0.95, v: 0.3, r: 4 }, { u: 0.55, v: 1, r: -2 }],
    [{ u: 0.6, v: 0, r: 3 }, { u: 0, v: 0.62, r: -5 }, { u: 1, v: 0.8, r: 7 }],
  ],
}
