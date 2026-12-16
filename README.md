# PromoDash mobile PDP

Mobile prototype of the PDP, written on the same stack as UAT so the parts can be lifted into the storefront.

## Run it

```
npm install
cp .env.example .env.local
npm run dev
```

- `/` opens the prototype: the phone, the moments to play, and the rules
- `/ridgeline-insulated-tumbler` opens the PDP alone, full width. Use this one on a real phone
- `npm test` checks the rules and the prices
- `npm run preview:build` makes the static version in `preview/dist`

## Put it on Vercel

No settings or keys are needed. Vercel detects Next.js and runs on the sample data. `CLAUDE.md` has the steps for Claude Code.

## Where to look first

| File | What it does |
|---|---|
| `lib/pdp/resolve-pdp-chrome.ts` | Decides what shows: header, preview band, Add to cart bar, bottom nav, section tabs. One pure function, no DOM |
| `hooks/use-pdp-scroll.ts` | Reads the scroll: which part of the page they are in, which way they are going, and when editing should end |
| `components/pdp/pdp-provider.tsx` | Holds the state. Editing starts and ends here |
| `styles/pdp-chrome.css` | All the movement, driven by data flags |

## What was read from UAT

- Next.js 16.3 App Router, Tailwind v4 with `pd-*` classes, lucide, Bricolage Grotesque and DM Sans through `next/font`. The font files sit in `app/fonts` so the build needs nothing from outside
- Class names kept: `pd-mobile-bottom-dock`, `pd-dock-nav__*`, `pd-navbar-mobile-scroll`, `pd-pdp-mobile-preview-band`, `pd-sheet`
- The dock keeps the same idea of flags: `data-visible`, `data-action`, `data-nav`, `data-sheet-open`

The UAT source code was not available, so component names, folders and CSS values are ours. Match them to the repo when lifting.

## Placeholders

`NEXT_PUBLIC_USE_FIXTURES=true` runs everything on sample data with no network calls. Every call sits in `lib/api/storefront-service.ts`.

| Call | Status |
|---|---|
| Final price, shipping estimate, session | Path seen on UAT. Method, payload and response to be confirmed |
| Artwork upload, add to cart | `REPLACE_ME` |
| `AUTH_SECRET`, `COMMERCE_API_TOKEN` | `REPLACE_ME`, server only |

## For production

- The prototype scrolls inside a container so it can sit in the phone frame. On the site, listen to the window scroll and make the overlays `position: fixed`
- The keyboard drawn on desktop is only for the demo. On a phone the real one opens, and `use-keyboard-inset.ts` keeps the text field above it

## Not wired

These show a short message with the Figma frame to follow: split colors (MA05 to MA09), saved designs (MB11), font list (MD05), variable text (ME01 to ME11), AI Design Assistant (MH01 to MH09), rename (MI03), 3D View, search, menu, account and cart.
