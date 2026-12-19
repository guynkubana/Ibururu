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
| `VITE_DROP_LIVE` | `false` = holding page for everyone, `true` = the full site |
| `VITE_DROP_PASSWORD_HASH` | fingerprint of the password typed on the holding page to preview the live site (see below) |
| `VITE_SIGNUP_ENDPOINT` | form service for the email sign-up (empty = opens an email draft) |
| `VITE_PAYMENT_READY` | `true` once the payment server is running |
| `VITE_PAYMENT_ENDPOINT` | the payment server's address |

**Every `VITE_` value ends up in the public website code.** It keeps values out of
GitHub, not away from visitors. The drop password is a light gate only; for real
privacy before launch, use your host's password protection. Never put a secret
key (such as Xentripay's) in this folder: it belongs on the payment server only.

Vite restarts by itself when `.env.local` changes.

### Setting or changing the drop password

The website never holds the password itself, only a fingerprint of it.

1. In `frontend/`, run `npm run hash-password`, type the new password twice
   (nothing shows while you type; at least 12 characters, e.g. three or four random words).
2. Copy the printed `VITE_DROP_PASSWORD_HASH=…` line into `.env.local`, replacing the old one.
3. On the live site, put the same value in your host's environment settings and redeploy.

Empty or missing = no password opens the site. The check needs https (or localhost),
so opening the dev server from a phone by its network address won't unlock.

## Everyday changes

| To change… | Edit |
| --- | --- |
| Products (add, remove, prices, colours, sizes) | `src/data/products.ts` |
| Product photos | put files in `public/products/`, list them in the product's `images` |
| Film videos | put mp4s in `public/film/`, list them in `src/data/film.ts` |
| Lookbook photos | put files in `public/lookbook/`, list them in `src/data/lookbook.ts` |
| Policy details (days, email, phone, legal name, draft mode) | `src/data/policies.ts` |
| Policy wording | `src/components/sections/Policies.tsx` |
| Menu links | `src/data/navigation.ts` |
| Payment methods | `src/data/payMethods.ts` |
| Shipping fee, clock, storage keys | `src/config/site.ts` |
| Colours, fonts, sizes, timings | `src/styles/global.css` (the tokens at the top) |

To add a product, copy one block in `products.ts`, give it a new unique `id`, and
change the values. Don't change the `id` of a product once the site is live:
customers' saved carts use it. TypeScript flags typos (such as `prise:`) in VS Code
and stops the build.

## Folder layout

```
public/            files served as they are (logo, photos, videos)
src/
  components/
    layout/        the frame: Scene, Header, Menu
    sections/      one per page: Holding, Shop, Checkout, Film, Lookbook, Policies, Contact
    ui/            reusable pieces: Button, Horizon, ProductCard, CartDrawer, …
  config/site.ts   settings (reads .env.local)
  data/            content: products, policies, menu, film, lookbook, districts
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
