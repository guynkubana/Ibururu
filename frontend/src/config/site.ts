/*
  SITE SETTINGS
  Values that change between your computer and the live site come from environment
  variables (see .env.example). Everything else that is a setting lives here.

  Note: every VITE_ variable ends up inside the public website code. Never put a
  secret (like a Xentripay key) in one. The drop password is kept only as a
  fingerprint, but the gate is still a light one for casual visitors, not real protection.
*/

const env = import.meta.env

const flag = (value: string | undefined, fallback: boolean) =>
  value === undefined || value === '' ? fallback : value === 'true'

const text = (value: string | undefined, fallback: string) => value ?? fallback

/** The drop: holding page until the collection is live. */
export const drop = {
  /** false = holding page for everyone; true = the full site. */
  live: flag(env.VITE_DROP_LIVE, false),
  /**
   * Fingerprint of the password typed on the holding page (shows the live site for
   * that browser session). Made with `npm run hash-password`; "" = no password works.
   */
  passwordHash: text(env.VITE_DROP_PASSWORD_HASH, ''),
  /** the line under IBURURU on the holding page. */
  note: 'Collection coming soon. Leave your email and we’ll tell you first.',
}

/**
 * Mugikari: products, stock and orders come from here. Every value is public by
 * design (the store name is how the website identifies itself; there is no secret).
 */
export const mugikari = {
  apiBase: text(env.VITE_MUGIKARI_API, 'https://api.mugikari.xyz/api/public'),
  storeName: text(env.VITE_MUGIKARI_STORE, 'Ibururu'),
  /**
   * id of the hidden "store key" product: while it is listed (status gallery or active)
   * the site is open for everyone; while it is a draft, the holding page shows.
   */
  storeKeyProductId: text(env.VITE_STORE_KEY_PRODUCT_ID, ''),
  /** give up on a request after this long */
  timeoutMs: 15000,
  /** opening the shop or checkout reloads the stock and delivery fee if they are older than this */
  refreshAfterMs: 60000,
}

/** Checkout and payment (Xentripay, through your own server). */
export const checkout = {
  /** flat delivery fee anywhere in Rwanda, in RWF (PLACEHOLDER: set your real fee). */
  shippingRwf: 3000,
  /** unpaid orders are cancelled after this many hours (shown on the confirmation) */
  payWithinHours: 24,
  /** false = checkout works but only shows a preview message when someone pays. */
  paymentReady: flag(env.VITE_PAYMENT_READY, false),
  /** YOUR server's URL (not Xentripay directly). It replies with {"url": "..."}. */
  paymentEndpoint: text(env.VITE_PAYMENT_ENDPOINT, ''),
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
