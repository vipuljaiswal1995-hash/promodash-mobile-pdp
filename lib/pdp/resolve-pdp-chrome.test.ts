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
  activeSheet: null,
};
const resolve = (changes: Partial<PdpChromeInput> = {}) => resolvePdpChrome({ ...landedInput, ...changes });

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
  assert.equal(chrome.commerceBar.isVisible, true);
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

test("enlarging the preview without editing keeps the commerce bar", () => {
  const chrome = resolve({ scrollZone: "steps", isPreviewEnlarged: true });
  assert.equal(chrome.previewBand.mode, "enlarged");
  assert.equal(chrome.commerceBar.isVisible, true);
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
