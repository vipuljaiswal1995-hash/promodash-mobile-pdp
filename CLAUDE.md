# PromoDash mobile PDP: instructions for Claude Code

A finished mobile prototype of the PromoDash PDP. The owner is a product designer, not a developer. Explain steps in plain words and run the commands yourself.

## Your job

Get this running and deploy it to Vercel as it is. Do not redesign, restructure or upgrade anything on the way.

1. `npm ci`
2. `npm run typecheck && npm test && npm run build`. All three pass in the delivered version. If one fails, fix the cause, not the test.
3. `npm run dev`, then check `/` and `/ridgeline-insulated-tumbler` at 390px wide.
4. Deploy with `npx vercel` for a preview link. If the owner is not logged in, ask them to finish the login in their browser. Never ask for a password or a token.
5. Open the deployed link and run the checklist below.
6. Share the preview link. Ask before running `npx vercel --prod`.

No environment variables are needed. Without them the app runs on sample data and makes no network calls.

## Routes

| Route | What it is |
|---|---|
| `/` | Phone in the middle, moments to play on the left, rules on the right. On a phone it fills the screen |
| `/ridgeline-insulated-tumbler` | The PDP alone. Use this on a real phone |

## Checklist

- [ ] Arriving: the bottom nav dissolves and the Add to cart bar fades in
- [ ] Scrolling into the steps: the small preview band replaces the header
- [ ] Uploading a logo: the big preview opens, the header and the Add to cart bar are both gone
- [ ] Minimise: the small band and the Add to cart bar come back
- [ ] Add text: the field sits above the keyboard and the Add to cart bar stays away
- [ ] Step 5: the sticky bar hides once the Add to cart button inside the step is on screen
- [ ] Below the steps: the header hides going down and returns going up
- [ ] Price: 1 piece is $7.20, with a logo $8.99, with a second side $10.78

## If the owner asks for changes

- What shows when: `lib/pdp/resolve-pdp-chrome.ts`. Update its tests and `lib/pdp/chrome-descriptions.ts`, which feeds the rules on the page
- Scroll distances: `hooks/use-pdp-scroll.ts`
- Movement and timing: `styles/pdp-chrome.css`
- Product, prices, copy: `lib/pdp/product-fixture.ts`
- Mobile only. Do not add a desktop PDP
- The PDP never shows the bottom nav
- US spelling in the screen copy ("color"). Full, descriptive variable names

## Keep out

- No real keys, tokens or live API addresses in the code or in `NEXT_PUBLIC_` variables. `REPLACE_ME` values stay until tech supplies them
- Do not connect to the UAT site
- Keep `robots: { index: false }` in `app/layout.tsx`
