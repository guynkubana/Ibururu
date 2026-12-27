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
npm run preview    # serves the built dist/ folder to try it
```

## Settings (`.env.local`)

Copy `.env.example` to `.env.local` and fill it in. `.env.local` is ignored by git,
so it never reaches GitHub.

| Setting | What it does |
| --- | --- |
| `VITE_DROP_LIVE` | only used when Mugikari can't be reached: `false` = holding page, `true` = the full site. Normally **Settings → Coming Soon Mode** in Mugikari opens and closes the site |
| `VITE_DROP_PASSWORD_HASH` | fingerprint of the password typed on the holding page to preview the live site (see below) |
| `VITE_MUGIKARI_API` | the address of Mugikari's public API |
| `VITE_MUGIKARI_STORE` | the store's name in Mugikari |

**Every `VITE_` value ends up in the public website code.** It keeps values out of
GitHub, not away from visitors. The drop password is a light gate only; for real
privacy before launch, use your host's password protection. Never put a secret
key in this folder: it belongs on a server only.

Vite restarts by itself when `.env.local` changes.

### Setting or changing the drop password

The website never holds the password itself, only a fingerprint of it.

1. In `frontend/`, run `npm run hash-password`, type the new password twice
   (nothing shows while you type; at least 12 characters, e.g. three or four random words).
2. Copy the printed `VITE_DROP_PASSWORD_HASH=…` line into `.env.local`, replacing the old one.
3. On the live site, put the same value in your host's environment settings and redeploy.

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
| Film videos | put mp4s in `public/film/`, list them in `src/data/film.ts` |
| Lookbook page layouts | `src/data/lookbook.ts` (the photos come from Mugikari) |
| Policy details (days, email, phone, legal name, date) | `src/data/policies.ts` |
| Policy wording | `src/components/sections/Policies.tsx` |
| Menu links | `src/data/navigation.ts` |
| Time to pay, clock, storage keys | `src/config/site.ts` |
| Colours, fonts, sizes, timings | `src/styles/global.css` (the tokens at the top) |
| Browser-tab icon | replace `public/favicon-light.png` (dark logo, for light tabs) and `public/favicon-dark.png` (light logo, for dark tabs): same names, square PNG, 192×192 or larger. `src/utils/themeFavicon.ts` picks one from the visitor's light/dark setting |
| Phone home-screen icon and old-browser icon | `public/apple-touch-icon.png` (180×180, solid background) and `public/favicon.ico` |
| Sun logo on the site (header, lookbook cover, receipt) | replace `public/logo-dark.png` (dark logo, shown on light backgrounds) and `public/logo-light.png` (light logo, shown on dark backgrounds): same names, transparent PNG. Each theme picks one in `src/styles/global.css` (`--logo-on-bg`, `--logo-on-plate`) |

## Folder layout

```
public/            files served as they are (logo, photos, videos)
src/
  components/
    layout/        the frame: Scene, Header, Menu
    sections/      one per page: Holding, Shop, Checkout, Order, Film, Lookbook, Policies, Contact
    ui/            reusable pieces: Button, Horizon, ProductCard, CartDrawer, …
  config/site.ts   settings (reads .env.local)
  api/             talks to Mugikari and turns its products into ours
  data/            content: product looks, policies, menu, film, lookbook, districts
  hooks/           behaviour: cart, checkout form, routing, season, album…
  styles/global.css  the only global stylesheet: tokens, dawn/twilight themes, base
  types/           the shape of products, cart lines, policies, media
  utils/           small helpers (price formatting)
  App.tsx          puts the pages together
```

Style rules: colours, fonts, shared sizes and timings are tokens in `global.css`;
each component's own styles live in its `.module.css` and use `var(--…)`.

## Branches

| Branch | Purpose |
| --- | --- |
| `reference` | the original single-file site, frozen; never edit |
| `main` | the live site |
| `dev` | where finished features come together |
| `feature/…` | one per piece of work, made from `dev`, merged back into `dev` |

When `dev` is checked and ready, it is merged into `main`.

## Hosting

Set the host's base folder to `frontend`, the build command to `npm run build`,
and the output folder to `dist`. Add the `VITE_` settings in the host's
environment variables (not in a committed file).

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
