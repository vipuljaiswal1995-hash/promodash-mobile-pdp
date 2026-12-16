import { apiConfig } from "@/lib/api/config";
import { requestJson } from "@/lib/api/request-json";
import { calculatePrice } from "@/lib/pdp/calculate-price";
import type { PriceBreakdown, ProductSelection } from "@/lib/pdp/types";

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function fetchFinalPrice(sku: string, selection: ProductSelection): Promise<PriceBreakdown> {
  if (apiConfig.usesFixtures) return calculatePrice(selection);
  return requestJson<PriceBreakdown>(apiConfig.finalPricePath, { sku, selection });
}

export async function fetchShippingEstimate(sku: string, quantity: number): Promise<{ arrivalDate: string }> {
  if (apiConfig.usesFixtures) return { arrivalDate: "Fri, Sep 25" };
  return requestJson(apiConfig.shippingEstimatePath, { sku, quantity });
}

export async function addToCart(sku: string, selection: ProductSelection): Promise<{ cartItemCount: number }> {
  if (apiConfig.usesFixtures) {
    await wait(900);
    return { cartItemCount: 1 };
  }
  return requestJson(apiConfig.addToCartPath, { sku, selection });
}
