import { PHOTOS_PER_PAGE } from '../data/lookbook'
import type { LookbookPhoto } from '../types/media'

/** One side of a leaf. */
export type AlbumPage =
  | { kind: 'cover' }
  | { kind: 'photos'; index: number; photos: readonly LookbookPhoto[] }
  | { kind: 'blank' }
  | { kind: 'backCover' }

export interface Leaf {
  /** the right-hand page while the leaf is unturned */
  front: AlbumPage
  /** the left-hand page once it is turned */
  back: AlbumPage
}

/**
 * How many photos go on each page: always two pages at a time, as few as the
 * photos need, shared as evenly as possible (3 = 2 + 1, 4 = 2 + 2, 7 = 2 + 2 + 2 + 1).
 */
export function pageSizes(count: number): number[] {
  const pages = 2 * Math.ceil(count / (2 * PHOTOS_PER_PAGE))
  return Array.from({ length: pages }, (_, i) => Math.floor(count / pages) + (i < count % pages ? 1 : 0))
}

/** The album's leaves: cover, the photo pages, back cover. */
export function buildLeaves(photos: readonly LookbookPhoto[]): Leaf[] {
  const pages: AlbumPage[] = [{ kind: 'cover' }]
  let used = 0
  pageSizes(photos.length).forEach((size, index) => {
    pages.push(size > 0 ? { kind: 'photos', index, photos: photos.slice(used, used + size) } : { kind: 'blank' })
    used += size
  })
  pages.push({ kind: 'backCover' })
  return pages.filter((_, i) => i % 2 === 0).map((front, i) => ({ front, back: pages[2 * i + 1] }))
}
