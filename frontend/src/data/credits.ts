export interface Credit {
  /** the words before the name */
  role: string
  /** the Instagram handle shown, with the @ */
  handle: string
}

/** The credits window, opened from the ">" side of the home menu. One line each, in order. */
export const credits: readonly Credit[] = [
  { role: 'Creative Direction & Design by', handle: '@vanityrepo' },
  { role: 'Website polished by', handle: '@yo_n1ga' },
]

/** The Instagram page for a handle. */
export const instagramUrl = (handle: string) => `https://instagram.com/${handle.replace(/^@/, '')}`
