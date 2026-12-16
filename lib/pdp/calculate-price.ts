import { bulkPriceTiers, printMethods, shippingSpeeds } from "@/lib/pdp/product-fixture";
import type { PriceBreakdown, ProductSelection } from "@/lib/pdp/types";

const roundToCents = (amount: number) => Math.round(amount * 100) / 100;

export function findPriceTier(quantity: number) {
  return [...bulkPriceTiers].reverse().find((tier) => quantity >= tier.minimumQuantity) ?? bulkPriceTiers[0];
}

export function calculatePrice(selection: ProductSelection): PriceBreakdown {
  const printMethod = printMethods[selection.printMethodId];
  const printedSides = new Set(selection.artworkElements.map((element) => element.side)).size;
  const basePrice = findPriceTier(selection.quantity).price;
  const printPricePerPiece = roundToCents(printMethod.price * printedSides);
  const unitPrice = roundToCents(basePrice + printPricePerPiece);
  const productTotal = roundToCents(basePrice * selection.quantity);
  const printTotal = roundToCents(printPricePerPiece * selection.quantity);
  const shippingTotal = shippingSpeeds[selection.shippingSpeed].price;

  return {
    basePrice,
    printedSides,
    printPricePerPiece,
    unitPrice,
    productTotal,
    printTotal,
    shippingTotal,
    orderTotal: roundToCents(productTotal + printTotal + shippingTotal),
    piecesBelowMinimum: printedSides > 0 ? Math.max(0, printMethod.minimumQuantity - selection.quantity) : 0,
  };
}

export const formatPrice = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
