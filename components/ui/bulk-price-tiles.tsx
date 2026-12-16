"use client";

import { usePdp } from "@/components/pdp/pdp-provider";
import { findPriceTier, formatPrice } from "@/lib/pdp/calculate-price";
import { bulkPriceTiers } from "@/lib/pdp/product-fixture";

export function BulkPriceTiles() {
  const { selection, updateSelection } = usePdp();
  const activeTier = findPriceTier(selection.quantity);
  return (
    <div className="pd-bulk-price-tiles">
      {bulkPriceTiers.map((tier) => (
        <button
          key={tier.label} type="button" className="pd-bulk-price-tile" aria-pressed={tier === activeTier}
          onClick={() => tier !== activeTier && updateSelection({ quantity: tier.minimumQuantity })}
        >
          {tier.label === "100+" && <span className="pd-bulk-price-best">BEST VALUE</span>}
          <strong>{tier.label}</strong>
          <span>{formatPrice(tier.price)} /ea</span>
        </button>
      ))}
    </div>
  );
}
