# IBURURU — website

The IBURURU shop, built with React, TypeScript and Vite. Styles use CSS Modules
(one `.module.css` next to each component) plus one global stylesheet.

## Run it

Needs Node.js 22 or newer. From this `frontend/` folder:

```bash
npm install        # once, and after package.json changes
npm run dev        # local site at http://localhost:5173 (reloads as you edit)
npm run build      # checks types and builds the live site into dist/
npm run lint       # checks the code with ESLint
npm test           # runs the tests
npm run preview    # serves the built dist/ folder to try it
```

## Settings (`.env.local`)

Copy `.env.example` to `.env.local` and fill it in. `.env.local` is ignored by git,
so it never reaches GitHub.

| Setting | What it does |
| --- | --- |
| `VITE_DROP_LIVE` | only used when Mugikari can't be reached: `false` = holding page, `true` = the full site. Normally **Settings → Coming Soon Mode** in Mugikari opens and closes the site |
| `VITE_DROP_PASSWORD_HASH` | local only: fingerprint of the password typed on the holding page to preview the site (see below) |
| `VITE_MUGIKARI_API` | the address of Mugikari's public API |
| `VITE_MUGIKARI_STORE` | the store's name in Mugikari |

**Every `VITE_` value ends up in the public website code.** It keeps values out of
GitHub, not away from visitors. Locally the drop password is a light, browser-only
gate; the live site uses the server gate instead (see [The server gate](#the-server-gate-vercel)),
whose password and secret are set on Vercel without `VITE_` and never reach the browser.
Never put a secret key in this folder.

Vite restarts by itself when `.env.local` changes.

### Setting or changing the drop password

The website never holds the password itself, only a fingerprint of it.

1. In `frontend/`, run `npm run hash-password`, type the new password twice
   (nothing shows while you type; at least 12 characters, e.g. three or four random words).
2. For local use, copy the printed `VITE_DROP_PASSWORD_HASH=…` line into `.env.local`,
   replacing the old one.
3. For the live site, put only the value (the part after `=`) in Vercel's
   `DROP_PASSWORD_HASH` setting, **without** `VITE_`, and redeploy.

Empty or missing = no password opens the site. The check needs https (or localhost),
so opening the dev server from a phone by its network address won't unlock.

## Mugikari

Products, stock, orders and newsletter sign-ups live in the owner's
[Mugikari](https://mugikari.xyz) dashboard; the website only reads and sends them.
Their API guide: https://mugikari.xyz/llms.txt?storeName=Ibururu

- **Open or close the site:** Settings → Coming Soon Mode. On = the holding page, off =
  the site is open. No redeploy needed.
- **Product status:** `active` = for sale, `gallery` = shown as "view only" without a
  price, `draft` = hidden. Active and gallery pieces also fill the lookbook, one photo each.
- **Sizes and colours** are the product's options. A combination with 0 stock is crossed out.
- **Payment instructions:** write `{total}` and `{order}` where the order's total and
  number should appear, e.g. `*182*8*1*000000*{total}#`.
- **Unpaid orders** are not cancelled automatically: cancel them in the dashboard, which
  puts the stock back. The hours shown to buyers are `payWithinHours` in `src/config/site.ts`.
- **A different MoMo number** given at checkout is in the order's delivery notes.

## Everyday changes

| To change… | Edit |
| --- | --- |
| Products, photos, prices, sizes, stock, delivery fee | the Mugikari dashboard (see above) |
| A piece's card (hour, sun position) and the swatch colours | `src/data/productLooks.ts` |
| Film videos | put mp4s in `public/film/`, list them in `src/data/film.ts` (see [Film videos](#film-videos)) |
| Lookbook page layouts | `src/data/lookbook.ts` (the photos come from Mugikari) |
| Policy details (days, email, phone, legal name, date) | `src/data/policies.ts` |
| Policy wording | `src/components/sections/Policies.tsx` |
| Menu links | `src/data/navigation.ts` |
| Credits (the ">" side of the home menu) | `src/data/credits.ts`: one line each, role and Instagram handle |
| Time to pay, clock, storage keys | `src/config/site.ts` |
| The theme the site opens in (dawn before noon on the visitor’s clock, twilight after; clicking IBURURU switches it) | `src/utils/seasonByTime.ts` |
| Colours, fonts, sizes, timings | `src/styles/global.css` (the tokens at the top) |
| Browser-tab icon | replace `public/favicon-light.png` (dark logo, for light tabs) and `public/favicon-dark.png` (light logo, for dark tabs): same names, square PNG, 192×192 or larger. `src/utils/themeFavicon.ts` picks one from the visitor's light/dark setting |
| Phone home-screen icon and old-browser icon | `public/apple-touch-icon.png` (180×180, solid background) and `public/favicon.ico` |
| IBURURU wordmark (top left on every page) | replace `public/wordmark.png`: same name, the lettering as a transparent PNG cut-out (any colour; the site fills it with the theme's text colour). If the new picture has a different shape, change `aspect-ratio: 616 / 144` in `src/components/layout/Header.module.css` |
| Sun logo on the site (lookbook cover, receipt) | replace `public/logo-dark.png` (dark logo, shown on light backgrounds) and `public/logo-light.png` (light logo, shown on dark backgrounds): same names, transparent PNG. Each theme picks one in `src/styles/global.css` (`--logo-on-bg`, `--logo-on-plate`) |

## Film videos

1. Export each video as an **MP4** (H.264 video, AAC sound), **16:9** landscape such as
   1920×1080, and ideally under **30 MB**: the frames are 16:9 (other shapes are cropped to
   fill them, never stretched), and GitHub refuses files over 100 MB. Name it in lowercase
   without spaces, e.g. `drop-one.mp4`.
2. Put it in `public/film/`.
3. List it in `src/data/film.ts`, one entry per video, in order:
   `{ src: '/film/drop-one.mp4', sunk: 55 }`. `sunk` is how far the sun has set on the
   cover shown before it plays (0 = fully up). An entry with `src: ''` is an empty placeholder.

Videos kept in `public/film/` are served by the site itself, which the security rules
allow. A video stored on another service (Cloudinary, Bunny, a Vercel Blob…) needs that
service's address added to `media-src` in `vercel.json`, or the browser refuses to play it.
YouTube and Vimeo are different: they play in an embedded player, not a plain video, so
using them would also need a change to `src/components/sections/Film.tsx` and a
`frame-src` rule.

## Folder layout

```
index.html         the shop page
holding.html       the holding page (sent while the site is closed; none of the shop's code)
middleware.ts      the server gate: decides which page a visitor gets (Vercel)
api/unlock.ts      checks the drop password on the server and gives the pass cookie (Vercel)
vercel.json        security headers for the live site
scripts/           hash-password.mjs (makes the password fingerprint)
public/            files served as they are: wordmark, logos, icons, fonts, film videos
src/
  components/
    layout/        the frame: Scene, Header, Menu
    sections/      one per page: Holding, Shop, Checkout, Order, Film, Lookbook, Policies, Contact
    ui/            reusable pieces: Button, Horizon, ProductCard, CartDrawer, PasswordDialog, Credits, …
  config/site.ts   settings (reads .env.local)
  api/             talks to Mugikari and turns its products into ours
  data/            content: product looks, policies, menu, credits, film, lookbook, districts
  hooks/           behaviour: cart, checkout form, routing, season, album…
  styles/global.css  the only global stylesheet: tokens, dawn/twilight themes, base
  types/           the shape of products, cart lines, policies, media
  utils/           small helpers: prices, album pages, orders, password check, tab icon, opening theme
  App.tsx          puts the shop pages together
  HoldingApp.tsx   the holding page on its own (holding.html)
```

Style rules: colours, fonts, shared sizes and timings are tokens in `global.css`;
each component's own styles live in its `.module.css` and use `var(--…)`.

## Branches

| Branch | Purpose |
| --- | --- |
| `reference` | the original single-file site, frozen; never edit |
| `main` | the live site |
| `dev` | where finished features come together |
| `feature/…`, `fix/…`, `chore/…` | one per piece of work (new feature, bug fix, tidy-up), made from `dev`, merged back into `dev` |

When `dev` is checked and ready, it is merged into `main`.

## Hosting

Set the host's base folder to `frontend`, the build command to `npm run build`,
and the output folder to `dist`. Add the settings in the host's environment
variables (not in a committed file): on Vercel, the table below.

### The server gate (Vercel)

On Vercel, `middleware.ts` runs before anything is sent. While Coming Soon Mode is on,
a visitor without a pass gets only the holding page (`holding.html`), and the shop's
code (`assets/index-*.js`) is refused. The password goes to `api/unlock.ts`, which
checks it on the server and sets a signed, HttpOnly pass cookie for 12 hours.

Vercel environment variables:

| Name | Value | Type |
| --- | --- | --- |
| `VITE_SERVER_GATE` | `true` | Config |
| `VITE_MUGIKARI_API` | `https://api.mugikari.xyz/api/public` | Config |
| `VITE_MUGIKARI_STORE` | `Ibururu` | Config |
| `DROP_PASSWORD_HASH` | the fingerprint from `npm run hash-password` | Secret |
| `GATE_SECRET` | 64 random characters (below) | Secret |
| `DROP_LIVE` | optional: `true` opens the site if Mugikari can't be reached | Config |

Do **not** set `VITE_DROP_PASSWORD_HASH` on Vercel. Make a `GATE_SECRET` with
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`;
changing it signs everyone out. Locally (`npm run dev`) there is no server gate and
the old browser-only lock is used.

`vercel.json` adds the security headers on Vercel: the Content-Security-Policy only lets
the page load its own files, Mugikari's API and Cloudinary pictures, and stops other
sites showing it in a frame. If the site starts using another service (videos hosted
elsewhere, analytics), add that address to the matching rule there, or it is blocked.
