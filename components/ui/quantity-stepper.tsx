"use client";

import { Minus, Plus } from "lucide-react";
import { usePdp } from "@/components/pdp/pdp-provider";

const MAXIMUM_QUANTITY = 10000;

export function QuantityStepper() {
  const { selection, updateSelection, setIsFieldFocused } = usePdp();
  const changeQuantity = (quantity: number) =>
    updateSelection({ quantity: Math.min(MAXIMUM_QUANTITY, Math.max(1, Math.round(quantity) || 1)) });

  return (
    <div className="pd-quantity-stepper">
      <button type="button" aria-label="One less" disabled={selection.quantity <= 1} onClick={() => changeQuantity(selection.quantity - 1)}><Minus size={18} strokeWidth={1.5} /></button>
      <input
        aria-label="Quantity" inputMode="numeric" enterKeyHint="done" value={selection.quantity}
        onChange={(event) => changeQuantity(Number(event.target.value.replace(/\D/g, "")))}
        onFocus={(event) => { setIsFieldFocused(true); event.target.select(); }}
        onBlur={() => setIsFieldFocused(false)}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
      />
      <button type="button" aria-label="One more" onClick={() => changeQuantity(selection.quantity + 1)}><Plus size={18} strokeWidth={1.5} /></button>
    </div>
  );
}
