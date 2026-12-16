import assert from "node:assert/strict";
import { test } from "node:test";
import { calculatePrice } from "./calculate-price";
import { resolvePdpChrome, type PdpChromeInput } from "./resolve-pdp-chrome";
import type { ArtworkElement, ProductSelection } from "./types";

const landedInput: PdpChromeInput = {
  isOnListingPage: false,
  scrollZone: "gallery",
  scrollDirection: "down",
  isEditing: false,
  isPreviewEnlarged: false,
  isKeyboardOpen: false,
  isInlineAddToCartVisible: false,
  isAtTop: true,
  activeSheet: null,
};
/**
 * Reaching the steps, or the content below them, means they have scrolled: a test that
 * puts them there is never also at the top. Pass isAtTop explicitly to say otherwise.
 */
const resolve = (changes: Partial<PdpChromeInput> = {}) => {
  const isAtTop = changes.isAtTop ?? (changes.scrollZone === undefined || changes.scrollZone === "gallery");
  return resolvePdpChrome({ ...landedInput, ...changes, isAtTop });
};

test("landing shows the header and the commerce bar, never the bottom navigation", () => {
  const chrome = resolve();
  assert.equal(chrome.header.isVisible, true);
  assert.equal(chrome.commerceBar.isVisible, true);
  assert.equal(chrome.bottomNavigation.isVisible, false);
  assert.equal(chrome.previewBand.mode, "hidden");
});

test("the preview band replaces the header inside the steps", () => {
  const chrome = resolve({ scrollZone: "steps" });
  assert.equal(chrome.header.isVisible, false);
  assert.equal(chrome.previewBand.mode, "compact");
});

test("editing is the only thing that keeps the commerce bar away whichever way they scroll", () => {
  for (const scrollDirection of ["up", "down"] as const) {
    const chrome = resolve({ scrollZone: "steps", isEditing: true, scrollDirection });
    assert.equal(chrome.commerceBar.isVisible, false);
    assert.equal(chrome.commerceBar.reason, "editing");
  }
});

test("scrolling the steps without editing, the commerce bar follows the scroll", () => {
  const inSteps = { scrollZone: "steps" } as const;
  assert.equal(resolve({ ...inSteps, scrollDirection: "down" }).commerceBar.isVisible, false);
  assert.equal(resolve({ ...inSteps, scrollDirection: "up" }).commerceBar.isVisible, true);
  assert.equal(resolve({ ...inSteps, scrollDirection: "up" }).commerceBar.reason, "scrolling-up");
});

test("below the steps the commerce bar follows the scroll too", () => {
  const below = { scrollZone: "content" } as const;
  assert.equal(resolve({ ...below, scrollDirection: "down" }).commerceBar.isVisible, false);
  assert.equal(resolve({ ...below, scrollDirection: "up" }).commerceBar.isVisible, true);
});

test("below the steps the commerce bar follows the scroll even if they never customized", () => {
  // Someone who only scrolls the page never touches a step. The bar still has to come
  // back below the steps, or it is gone for the whole rest of the page.
  const justReading = { scrollZone: "content" } as const;
  assert.equal(resolve({ ...justReading, scrollDirection: "up" }).commerceBar.isVisible, true);
  assert.equal(resolve({ ...justReading, scrollDirection: "up" }).commerceBar.reason, "scrolling-up");
  assert.equal(resolve({ ...justReading, scrollDirection: "down" }).commerceBar.isVisible, false);
});

test("the commerce bar greets them at the top, whatever else is true", () => {
  for (const scrollDirection of ["up", "down"] as const)
      assert.equal(resolve({ scrollZone: "gallery", isAtTop: true, scrollDirection }).commerceBar.isVisible, true);
});

test("the commerce bar dissolves as soon as they scroll away from the top", () => {
  const movedOff = { scrollZone: "gallery", isAtTop: false } as const;
  assert.equal(resolve({ ...movedOff, scrollDirection: "down" }).commerceBar.isVisible, false);
  assert.equal(resolve({ ...movedOff, scrollDirection: "down" }).commerceBar.reason, "reading-down");
  // and it comes straight back on the way up, still among the photos
  assert.equal(resolve({ ...movedOff, scrollDirection: "up" }).commerceBar.isVisible, true);
});

test("the quantity sheet keeps the commerce bar above it", () => {
  const chrome = resolve({ scrollZone: "steps", activeSheet: "quantity", isInlineAddToCartVisible: true });
  assert.equal(chrome.commerceBar.isVisible, true);
  assert.equal(chrome.commerceBar.isAboveSheet, true);
});

test("editing hides the header and the commerce bar in every zone and direction", () => {
  for (const scrollZone of ["gallery", "steps", "content"] as const)
    for (const scrollDirection of ["up", "down"] as const) {
      const chrome = resolve({ isEditing: true, scrollZone, scrollDirection });
      assert.equal(chrome.header.isVisible, false);
      assert.equal(chrome.commerceBar.isVisible, false);
      assert.equal(chrome.previewBand.mode, "enlarged");
    }
});

test("enlarging the preview without editing leaves the commerce bar to the usual rules", () => {
  const chrome = resolve({ scrollZone: "steps", isPreviewEnlarged: true });
  assert.equal(chrome.previewBand.mode, "enlarged");
  assert.equal(chrome.commerceBar.isVisible, false);
  assert.equal(resolve({ scrollZone: "steps", isPreviewEnlarged: true, scrollDirection: "up" }).commerceBar.isVisible, true);
});

test("the commerce bar hides for the keyboard and for the inline button", () => {
  assert.equal(resolve({ isKeyboardOpen: true }).commerceBar.isVisible, false);
  assert.equal(resolve({ scrollZone: "steps", isInlineAddToCartVisible: true }).commerceBar.isVisible, false);
});

test("below the steps the header follows the scroll direction", () => {
  assert.equal(resolve({ scrollZone: "content", scrollDirection: "down" }).header.isVisible, false);
  assert.equal(resolve({ scrollZone: "content", scrollDirection: "up" }).header.isVisible, true);
  assert.equal(resolve({ scrollZone: "content" }).sectionTabs.isVisible, true);
});

test("the bottom navigation shows on the listing page only", () => {
  const chrome = resolve({ isOnListingPage: true });
  assert.equal(chrome.bottomNavigation.isVisible, true);
  assert.equal(chrome.commerceBar.isVisible, false);
});

const selection = (changes: Partial<ProductSelection>): ProductSelection => ({
  colorId: "sunset-orange", size: "20 oz", printMethodId: "full-color", shippingSpeed: "standard", quantity: 1, artworkElements: [], ...changes,
});
const artworkOn = (side: ArtworkElement["side"]) => ({ side }) as ArtworkElement;

test("prices match the Figma sample figures", () => {
  assert.equal(calculatePrice(selection({})).orderTotal, 7.2);
  assert.equal(calculatePrice(selection({ artworkElements: [artworkOn("front")] })).orderTotal, 8.99);
  assert.equal(calculatePrice(selection({ artworkElements: [artworkOn("front"), artworkOn("back")] })).orderTotal, 10.78);
  assert.equal(calculatePrice(selection({ quantity: 50 })).orderTotal, 240);
  const belowLaserMinimum = calculatePrice(selection({ quantity: 6, printMethodId: "laser", artworkElements: [artworkOn("front")] }));
  assert.equal(belowLaserMinimum.orderTotal, 55.14);
  assert.equal(belowLaserMinimum.piecesBelowMinimum, 18);
});
