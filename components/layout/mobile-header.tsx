"use client";

import { Menu, Search, ShoppingCart, User } from "lucide-react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { PdImage } from "@/components/ui/pd-image";

export function MobileHeader() {
  const { chrome, cartItemCount, selection, openSheet, leaveToListing, showToast } = usePdp();
  const leavePage = () => (selection.artworkElements.length ? openSheet("leave-page") : leaveToListing());
  return (
    <header className="pd-navbar-root pd-navbar-mobile-scroll" data-visible={chrome.header.isVisible} inert={!chrome.header.isVisible}>
      <button type="button" aria-label="PromoDash home" className="pd-navbar-logo" onClick={leavePage}><PdImage src="pdp/promodash-logo.svg" alt="PromoDash" width={110} height={22} /></button>
      <div>
        <button type="button" aria-label="Search" onClick={() => showToast("Search isn't part of this prototype")}><Search strokeWidth={1.5} /></button>
        <button type="button" aria-label="Account" onClick={() => showToast("My Account isn't part of this prototype")}><User strokeWidth={1.5} /></button>
        <button type="button" aria-label={`Cart, ${cartItemCount} items`} onClick={() => showToast("The cart opens from here")}><ShoppingCart strokeWidth={1.5} />{cartItemCount > 0 && <span>{cartItemCount}</span>}</button>
        <button type="button" aria-label="Menu" onClick={() => showToast("The menu isn't part of this prototype")}><Menu strokeWidth={1.5} /></button>
      </div>
    </header>
  );
}
