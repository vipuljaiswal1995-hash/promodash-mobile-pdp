"use client";

import { usePdp } from "@/components/pdp/pdp-provider";
import { PdImage } from "@/components/ui/pd-image";
import { product } from "@/lib/pdp/product-fixture";

export function ListingPlaceholder() {
  const { enterFromListing, isOnListingPage } = usePdp();
  return (
    <div className="pd-listing-placeholder" inert={!isOnListingPage}>
      <div className="pd-listing-placeholder-header"><PdImage src="pdp/promodash-logo.svg" alt="PromoDash" width={110} height={22} /></div>
      <h1 className="pd-h3">Drinkware</h1>
      <button type="button" onClick={enterFromListing}>
        <span><PdImage src="pdp/customer-trio.webp" alt="" /></span><strong>{product.name}</strong><small>from <b>$7.20</b></small>
      </button>
      <i /><i data-short="true" />
      <p className="pd-note">Stand-in for the PLP. Tap the product to open the PDP.</p>
    </div>
  );
}
