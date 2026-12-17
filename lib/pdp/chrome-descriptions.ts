import type { ChromeReason, PreviewBandMode } from "@/lib/pdp/resolve-pdp-chrome";

export const reasonDescriptions: Record<ChromeReason, string> = {
  "listing-page": "They are on the listing.",
  "product-page": "The PDP has no bottom nav.",
  gallery: "They are still looking at the product photos.",
  "replaced-by-preview-band": "The preview band is sitting in its place.",
  editing: "They are editing artwork, so nothing else competes.",
  "keyboard-open": "The keyboard is open.",
  "reading-down": "They are scrolling down.",
  "scrolling-up": "They scrolled back up.",
  "inline-add-to-cart-visible": "The Add to cart button inside step 5 is on screen.",
  "main-action": "This is the main action on the page.",
  "reading-sections": "They are below the steps.",
  "not-in-sections": "They are not below the steps yet.",
};

export const previewBandDescriptions: Record<PreviewBandMode, string> = {
  hidden: "They are outside the steps.",
  compact: "They are filling the steps, so a small preview stays in view.",
  enlarged: "They opened the big preview or are editing on it.",
};

export const chromeRules = [
  { moment: "Arriving from the listing", header: "Shows", previewBand: "Hidden", addToCartBar: "Fades in", bottomNav: "Dissolves" },
  { moment: "At the top, before they have moved", header: "Shows", previewBand: "Hidden", addToCartBar: "Shows", bottomNav: "Hidden" },
  { moment: "Among the photos, scrolling down", header: "Shows", previewBand: "Hidden", addToCartBar: "Dissolves", bottomNav: "Hidden" },
  { moment: "Among the photos, scrolling up", header: "Shows", previewBand: "Hidden", addToCartBar: "Shows", bottomNav: "Hidden" },
  { moment: "In the steps, scrolling down", header: "Hidden", previewBand: "Small, 177px", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "In the steps, scrolling up", header: "Hidden", previewBand: "Small, 177px", addToCartBar: "Shows", bottomNav: "Hidden" },
  { moment: "Big preview open, nothing selected", header: "Hidden", previewBand: "Big, 426px", addToCartBar: "Follows the rules above", bottomNav: "Hidden" },
  { moment: "Editing artwork or text", header: "Hidden", previewBand: "Big, 426px", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "Typing, keyboard open", header: "Stays as it was", previewBand: "Stays as it was", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "Add to cart button in step 5 on screen", header: "Hidden", previewBand: "Small, 177px", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "Quantity sheet open", header: "Stays as it was", previewBand: "Stays as it was", addToCartBar: "Shows, above the sheet", bottomNav: "Hidden" },
  { moment: "Below the steps, scrolling down", header: "Hidden", previewBand: "Hidden", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "Below the steps, scrolling up", header: "Shows", previewBand: "Hidden", addToCartBar: "Shows", bottomNav: "Hidden" },
];

export const scrollNumbers = [
  { label: "Header hides after scrolling down", amount: "24px" },
  { label: "Header returns after scrolling up", amount: "12px" },
  { label: "Preview band comes in", amount: "Step 1 reaches 184px from the top" },
  { label: "Header and preview band swap", amount: "240ms" },
  { label: "Small preview grows to big", amount: "280ms" },
  { label: "Bottom nav dissolves", amount: "200ms, fades and drops 12px" },
  { label: "Add to cart bar fades in", amount: "240ms, starts 80ms later" },
  { label: "Jump to the next step", amount: "340ms" },
  { label: "Reduced motion turned on", amount: "No movement, only show and hide" },
];

/** Everything a developer needs to reproduce the touch behaviour, with the numbers it was built to. */
export const gestureReference = [
  { gesture: "Tap artwork", where: "Big preview, main photo, 3D view", does: "Selects it, and opens the big preview when the tap came from elsewhere", number: "Under 4px of movement counts as a tap" },
  { gesture: "Tap selected text", where: "Big preview", does: "Opens the keyboard on that text", number: "Second tap within 320ms also counts" },
  { gesture: "Tap the empty frame", where: "Big preview", does: "Drops the selection so the whole preview shows; the preview stays big. Mid-typing it commits the text and puts the keyboard down", number: "Under 4px of movement, and clear of the selection's own buttons" },
  { gesture: "Drag artwork", where: "Big preview", does: "Moves it inside the print area", number: "Stops at 0.4 of the print area from the middle" },
  { gesture: "Pinch artwork", where: "Big preview", does: "Resizes it from the size it was when the fingers landed", number: "Between 0.35x and 1.25x" },
  { gesture: "Turn two fingers", where: "Big preview", does: "Rotates it", number: "Snaps within 6 degrees of every 45" },
  { gesture: "Snap to middle", where: "Big preview", does: "Latches to the centre line and shows a guide", number: "Within 0.022 of the print area, then one short buzz" },
  { gesture: "Corner handle", where: "Big preview", does: "Resizes with one finger, for people who do not pinch", number: "Same limits as the pinch" },
  { gesture: "Pinch the product", where: "Big preview, main photo", does: "Zooms the product, two fingers also pan it", number: "Between 1x and 3x" },
  { gesture: "Double tap the product", where: "Big preview, main photo", does: "Zooms to 2x, and back out again", number: "Two taps within 320ms" },
  { gesture: "Zoom buttons", where: "Big preview always, main photo once zoomed", does: "Zoom in, out, and fit back to the frame", number: "0.5x a press; the photo keeps them hidden until there is something to undo" },
  { gesture: "Drag while zoomed", where: "Big preview, main photo", does: "Pans the product", number: "Stops at the edge of the frame" },
  { gesture: "Drag in 3D", where: "3D view", does: "Turns the tumbler and keeps turning as it eases off", number: "0.45 degrees per pixel, slowing by 6% a frame" },
  { gesture: "Pinch in 3D", where: "3D view", does: "Zooms the model; a second finger takes over from a turn", number: "Between 1x and 2.6x" },
  { gesture: "Arrow keys", where: "Big preview", does: "Nudges the selected piece, for precise placement and for people who do not use a touchscreen", number: "0.01 of the print area a press, 0.05 with Shift" },
  { gesture: "Delete key", where: "Big preview", does: "Removes the selected piece", number: "Backspace does the same" },
] as const;

/** Where the prototype stands in for something the real storefront has to do properly. */
export const handoffNotes = [
  { area: "Keyboard and screen readers", note: "Every piece of artwork is a labelled control: it takes focus, announces what it is and which side it is on, and answers the arrow keys and Delete. Pieces in the small band are decorative and stay hidden from assistive tech. Keep this when you rebuild it." },
  { area: "Touch targets", note: "The zoom and reset controls look 36px but their buttons are 44px, which is the smallest comfortable target. Keep the hit area even if the circle changes size." },
  { area: "3D view", note: "The body photo stays still and the printed faces wrap around it, which is true for a cylinder. The live site renders a real model from the catalog API — use that model and keep these controls." },
  { area: "Scrolling", note: "The prototype scrolls inside a container so it can sit in a phone frame. On the site, listen to the window scroll and make the overlays position: fixed." },
  { area: "Keyboard", note: "The drawn keyboard is for the desktop demo only. On a phone the real one opens and use-keyboard-inset.ts keeps the field above it, from visualViewport." },
  { area: "Haptics", note: "navigator.vibrate is Android only. iOS has no web equivalent, so every snap also shows a guide line and never relies on the buzz." },
  { area: "Photo carousel", note: "One finger still swipes between photos. A second finger, or a zoomed-in product, hands the gesture to the stage instead." },
];
