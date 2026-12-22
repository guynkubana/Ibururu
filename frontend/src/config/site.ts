/*
  SITE SETTINGS
  Values that change between your computer and the live site come from environment
  variables (see .env.example). Everything else that is a setting lives here.

  Note: every VITE_ variable ends up inside the public website code. Never put a
  secret in one. The drop password is kept only as a
  fingerprint, but the gate is still a light one for casual visitors, not real protection.
*/

// each value is read by its full name, so the build only includes the ones used

const flag = (value: string | undefined, fallback: boolean) =>
  value === undefined || value === '' ? fallback : value === 'true'

const text = (value: string | undefined, fallback: string) => value ?? fallback

/** The drop: holding page until the collection is live. */
export const drop = {
  /**
   * Coming Soon Mode in Mugikari opens and closes the site. This is only used when
   * Mugikari can't be reached: false = holding page, true = the full site.
   */
  live: flag(import.meta.env.VITE_DROP_LIVE, false),
  /**
   * Fingerprint of the password typed on the holding page (shows the live site for
   * that browser session). Made with `npm run hash-password`; "" = no password works.
   * Left out of the build when the server gate is on: Vercel checks the password then.
   */
  passwordHash: import.meta.env.VITE_SERVER_GATE === 'true' ? '' : text(import.meta.env.VITE_DROP_PASSWORD_HASH, ''),
  /**
   * true on Vercel: the server gate (middleware.ts) only sends this site to visitors
   * who may see it, so it opens straight away and the password is checked on the server.
   */
  serverGate: flag(import.meta.env.VITE_SERVER_GATE, false),
  /** the line under IBURURU on the holding page. */
  note: 'Collection coming soon. Leave your email and we’ll tell you first.',
}

/**
 * Mugikari: products, stock and orders come from here. Every value is public by
 * design (the store name is how the website identifies itself; there is no secret).
 */
export const mugikari = {
  apiBase: text(import.meta.env.VITE_MUGIKARI_API, 'https://api.mugikari.xyz/api/public'),
  storeName: text(import.meta.env.VITE_MUGIKARI_STORE, 'Ibururu'),
  /** give up on a request after this long */
  timeoutMs: 15000,
  /** opening the shop or checkout reloads the stock and delivery fee if they are older than this */
  refreshAfterMs: 60000,
}

/** Checkout. Orders go to Mugikari; the delivery fee it sends is used when it has loaded. */
export const checkout = {
  /** delivery fee shown only if the one from Mugikari is missing, in RWF */
  shippingRwf: 3000,
  /** unpaid orders are cancelled after this many hours (shown on the confirmation) */
  payWithinHours: 24,
}

/**
 * The most characters each typed field takes: long enough for real details, short
 * enough that nobody can paste pages of text into an order or a message.
 */
export const maxLengths = {
  name: 80,
  email: 254,
  phone: 20,
  sector: 60,
  address: 160,
  notes: 500,
  message: 2000,
  password: 128,
}

/** Money formatting: "25,000 rwf". */
export const currency = {
  locale: 'en-US',
  suffix: ' rwf',
}

/** The header clock. */
export const clock = {
  locale: 'en-GB',
  timeZone: 'Africa/Kigali',
  /** read by screen readers */
  label: 'Local time in Kigali, Rwanda',
  tickMs: 1000,
}

/** Keys used to remember things in the visitor's browser. Changing one forgets what was saved. */
export const storageKeys = {
  unlocked: 'ibururu_unlocked',
  /** "-v2": bags saved before the Mugikari shop are left behind */
  bag: 'ibururu-bag-v2',
  checkoutForm: 'ibururu-checkout',
  /** this tab's checkout attempt (its order key), so a retry never makes a second order */
  orderAttempt: 'ibururu-order-attempt',
  /** the latest order placed in this browser, for the confirmation and receipt */
  lastOrder: 'ibururu-last-order',
}

/** Timings that code needs (CSS timings are in styles/global.css). */
export const timing = {
  /** how long the intro animation plays, in ms. */
  introMs: 3000,
  /**
   * longest wait for Mugikari before choosing between the holding page and the
   * full site (kept under introMs so the intro still plays in full).
   */
  gateWaitMs: 1200,
}

/** Screen widths used by code; the CSS media queries use the same numbers. */
export const breakpoints = {
  small: 560,
  album: 700,
  phone: 760,
  tablet: 860,
}
