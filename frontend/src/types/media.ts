/** One video in the film row. */
export interface FilmItem {
  /** Path or link to an mp4. "" = placeholder poster. */
  src: string
  /** How far the sun has sunk on the poster: 0 = fully up. */
  sunk: number
}

/** One photo in the lookbook album. */
export interface LookbookPhoto {
  /** Image address. "" = placeholder. */
  src: string
  /** How far the sun has sunk on the placeholder: 0 = fully up. */
  sunk: number
  /** the piece in the photo, for screen readers */
  name: string
}

/** Where a polaroid sits on an album page. */
export interface PolaroidSpot {
  /** Across the safe area, 0 to 1. */
  u: number
  /** Down the safe area, 0 to 1. */
  v: number
  /** Tilt in degrees. */
  r: number
}
