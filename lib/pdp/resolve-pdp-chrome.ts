import type { ActiveSheet } from "@/lib/pdp/types";

export type ScrollZone = "gallery" | "steps" | "content";
export type ScrollDirection = "up" | "down";
export type PreviewBandMode = "hidden" | "compact" | "enlarged";

export interface PdpChromeInput {
  isOnListingPage: boolean;
  scrollZone: ScrollZone;
  scrollDirection: ScrollDirection;
  isEditing: boolean;
  isPreviewEnlarged: boolean;
  isKeyboardOpen: boolean;
  isInlineAddToCartVisible: boolean;
  isAtTop: boolean;
  activeSheet: ActiveSheet | null;
}

export type ChromeReason =
  | "listing-page"
  | "product-page"
  | "gallery"
  | "replaced-by-preview-band"
  | "editing"
  | "keyboard-open"
  | "reading-down"
  | "scrolling-up"
  | "inline-add-to-cart-visible"
  | "main-action"
  | "reading-sections"
  | "not-in-sections";

interface ChromeElement {
  isVisible: boolean;
  reason: ChromeReason;
}

export interface PdpChrome {
  header: ChromeElement;
  previewBand: { mode: PreviewBandMode };
  commerceBar: ChromeElement & { isAboveSheet: boolean };
  bottomNavigation: ChromeElement;
  sectionTabs: ChromeElement;
}

const show = (reason: ChromeReason): ChromeElement => ({ isVisible: true, reason });
const hide = (reason: ChromeReason): ChromeElement => ({ isVisible: false, reason });

function resolveHeader(input: PdpChromeInput): ChromeElement {
  if (input.isOnListingPage) return show("listing-page");
  if (input.isEditing) return hide("editing");
  if (input.isPreviewEnlarged || input.scrollZone === "steps") return hide("replaced-by-preview-band");
  if (input.scrollZone === "gallery") return show("gallery");
  return input.scrollDirection === "up" ? show("scrolling-up") : hide("reading-down");
}

function resolvePreviewBandMode(input: PdpChromeInput): PreviewBandMode {
  if (input.isOnListingPage) return "hidden";
  if (input.isEditing || input.isPreviewEnlarged) return "enlarged";
  return input.scrollZone === "steps" ? "compact" : "hidden";
}

function resolveCommerceBar(input: PdpChromeInput): ChromeElement {
  if (input.isOnListingPage) return hide("listing-page");
  if (input.isKeyboardOpen) return hide("keyboard-open");
  if (input.isEditing) return hide("editing");
  // The quantity sheet lifts the bar above itself, so it stays whatever else is on screen.
  if (input.activeSheet === "quantity") return show("main-action");
  if (input.isInlineAddToCartVisible) return hide("inline-add-to-cart-visible");
  // Landing on the page, before they have moved: the bar greets them.
  if (input.isAtTop) return show("main-action");
  // Everywhere else it follows the scroll. Editing, handled above, is the only state
  // that keeps the bar away whichever way they are going.
  return input.scrollDirection === "up" ? show("scrolling-up") : hide("reading-down");
}

function resolveSectionTabs(input: PdpChromeInput): ChromeElement {
  if (input.isOnListingPage || input.isEditing || input.scrollZone !== "content") return hide("not-in-sections");
  return show("reading-sections");
}

export function resolvePdpChrome(input: PdpChromeInput): PdpChrome {
  return {
    header: resolveHeader(input),
    previewBand: { mode: resolvePreviewBandMode(input) },
    commerceBar: { ...resolveCommerceBar(input), isAboveSheet: input.activeSheet === "quantity" },
    bottomNavigation: input.isOnListingPage ? show("listing-page") : hide("product-page"),
    sectionTabs: resolveSectionTabs(input),
  };
}
