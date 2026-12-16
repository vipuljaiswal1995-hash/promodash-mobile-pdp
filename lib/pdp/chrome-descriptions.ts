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
  customizing: "They are still making it theirs, so nothing rushes them to the cart.",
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
  { moment: "Looking at the photos", header: "Shows", previewBand: "Hidden", addToCartBar: "Shows", bottomNav: "Hidden" },
  { moment: "Steps 1 to 3, before a print method", header: "Hidden", previewBand: "Small, 177px", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "Print method picked, scrolling down", header: "Hidden", previewBand: "Small, 177px", addToCartBar: "Hidden", bottomNav: "Hidden" },
  { moment: "Print method picked, scrolling up", header: "Hidden", previewBand: "Small, 177px", addToCartBar: "Shows", bottomNav: "Hidden" },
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
