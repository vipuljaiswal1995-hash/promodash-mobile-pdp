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
- [ ] Scrolling: the Add to cart bar dissolves the moment you move off the top, and comes back on the way up
- [ ] Editing artwork or text: the bar stays away whichever way you scroll — this is the only thing that overrides the scroll
- [ ] Uploading a logo: the big preview opens, the header and the Add to cart bar are both gone
- [ ] Whenever the big preview is open, Color & size steps out of the list and step 2 sits directly under it; it comes back on Minimise
- [ ] Minimise: the small band comes back, and the Add to cart bar returns to following the scroll
- [ ] Add text: the field sits above the keyboard and the Add to cart bar stays away
- [ ] Step 5: the sticky bar hides once the Add to cart button inside the step is on screen
- [ ] Below the steps: the header hides going down and returns going up
- [ ] Price: 1 piece is $7.20, with a logo $8.99, with a second side $10.78

Direct manipulation, on the big preview:

- [ ] Drag the artwork to move it; it snaps to the middle and a guide line shows
- [ ] Pinch the artwork with two fingers to resize it, and turn to rotate; rotation snaps every 45 degrees
- [ ] Tap artwork to select it; tap selected text to open the keyboard
- [ ] Tap the frame away from any artwork: the selection and its handles clear so the whole preview shows, and the preview stays big. Tapping a piece picks it up again
- [ ] The same holds for a design and for text, and mid-typing: tapping the frame commits the text and puts the keyboard down. A text box they never filled in is dropped rather than left blank on the product
- [ ] The selection's own buttons still answer taps, so the area right around a piece belongs to them, not to the frame
- [ ] Tap artwork on the main photo at the top: it opens the big preview with that piece selected
- [ ] Pinch anywhere else to zoom the product, drag to pan, double tap to zoom in and out
- [ ] The photo at the top carries no zoom buttons until it is zoomed; fit returns it and they go away again. The big preview keeps them throughout
- [ ] 3D View: drag to turn the tumbler, it keeps turning and eases off; zoom and reset work; View Photos goes back
- [ ] Tap artwork on the 3D model: it closes 3D and opens the editor with that piece selected, on the side it was tapped
- [ ] A drag that starts on artwork turns the model instead of opening the editor
- [ ] On Android, a short buzz when artwork snaps to the middle, is selected or is deleted. iOS has no equivalent, so every snap also shows a guide line
- [ ] Pinch the 3D model to zoom it, not just the + and - buttons
- [ ] With a keyboard: Tab to a piece, arrow keys nudge it, Shift makes a bigger step, Delete removes it, and undo walks back one nudge at a time
- [ ] Every control in the gallery is at least 44px to the thumb, and focus is visible on each one
- [ ] Scroll the whole page without touching a step: the Add to cart bar follows the scroll the whole way, hiding downward and returning on any scroll up

## If the owner asks for changes

- What shows when: `lib/pdp/resolve-pdp-chrome.ts`. Update its tests and `lib/pdp/chrome-descriptions.ts`, which feeds the rules on the page
- Gestures on the artwork and the product: `components/pdp/product-stage.tsx`
- The AI Design Assistant is out for this phase. Its row lived in `ArtworkStep` in `components/pdp/configurator-steps.tsx`; `.pd-assistant-row` in `styles/pdp-configurator.css` is still there for when it returns
- The simulated 3D view: `components/pdp/product-spin.tsx`. The body photo stays put and the printed faces wrap round it, because a plain tumbler is a cylinder. The live site renders a real model from the catalog API; swap this out when that model is available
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
