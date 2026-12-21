import { describe, expect, it } from 'vitest'
import type { LookbookPhoto } from '../types/media'
import { buildLeaves, pageSizes } from './albumPages'

const photosOf = (count: number): LookbookPhoto[] =>
  Array.from({ length: count }, (_, i) => ({ src: `/${i}.jpg`, sunk: 0, name: `piece ${i}` }))

describe('pageSizes', () => {
  it.each([
    [0, []],
    [1, [1, 0]],
    [2, [1, 1]],
    [3, [2, 1]],
    [4, [2, 2]],
    [5, [3, 2]],
    [6, [3, 3]],
    [7, [2, 2, 2, 1]],
    [10, [3, 3, 2, 2]],
    [18, [3, 3, 3, 3, 3, 3]],
  ])('%i products', (count, sizes) => {
    expect(pageSizes(count)).toEqual(sizes)
  })

  it('keeps every rule from 1 to 20 products', () => {
    for (let count = 1; count <= 20; count++) {
      const sizes = pageSizes(count)
      expect(sizes.reduce((a, b) => a + b, 0)).toBe(count)
      expect(sizes.length % 2).toBe(0)
      expect(Math.max(...sizes)).toBeLessThanOrEqual(3)
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1)
    }
  })
})

describe('buildLeaves', () => {
  it('starts with the cover, ends with the back cover, and keeps every photo in order', () => {
    for (let count = 1; count <= 20; count++) {
      const photos = photosOf(count)
      const pages = buildLeaves(photos).flatMap((leaf) => [leaf.front, leaf.back])
      expect(pages[0].kind).toBe('cover')
      expect(pages.at(-1)?.kind).toBe('backCover')
      expect(pages.flatMap((page) => (page.kind === 'photos' ? page.photos : []))).toEqual(photos)
    }
  })

  it('puts a blank page beside a single photo', () => {
    expect(buildLeaves(photosOf(1))[1].front.kind).toBe('blank')
  })
})
