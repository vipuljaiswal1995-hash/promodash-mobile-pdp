"use client";

import { ChevronDown, Heart, House, LayoutGrid, ShoppingCart, User } from "lucide-react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { formatPrice } from "@/lib/pdp/calculate-price";

const navigationItems = [
  { label: "Home", icon: House }, { label: "Categories", icon: LayoutGrid }, { label: "Wishlist", icon: Heart }, { label: "Account", icon: User },
];

export function MobileBottomDock() {
  const { chrome, selection, price, activeSheet, openSheet, closeSheet, submitAddToCart, isAddingToCart } = usePdp();
  const isQuantityOpen = activeSheet === "quantity";
  return (
    <div className="pd-mobile-bottom-dock" data-visible={chrome.commerceBar.isVisible || chrome.bottomNavigation.isVisible} data-action={chrome.commerceBar.isVisible ? "commerce" : "none"} data-nav={chrome.bottomNavigation.isVisible} data-sheet-open={chrome.commerceBar.isAboveSheet}>
      <section className="pd-mobile-bottom-dock-actions" aria-label="Page actions" inert={!chrome.commerceBar.isVisible}>
        <p className="pd-commerce-price"><strong>{formatPrice(price.orderTotal)}</strong>{formatPrice(price.unitPrice)}/ea</p>
        <button type="button" className="pd-commerce-quantity" aria-expanded={isQuantityOpen} onClick={() => (isQuantityOpen ? closeSheet() : openSheet("quantity"))}>Qty <b>{selection.quantity.toLocaleString("en-US")}</b><ChevronDown size={14} /></button>
        <button type="button" className="pd-button pd-button-primary pd-button-sm" aria-busy={isAddingToCart} onClick={() => { closeSheet(); submitAddToCart(); }}><ShoppingCart size={18} strokeWidth={1.5} />{isAddingToCart ? "Adding…" : "Add to cart"}</button>
      </section>
      <nav className="pd-mobile-bottom-dock-nav" aria-label="Main" inert={!chrome.bottomNavigation.isVisible}>
        <ul className="pd-dock-nav__list">
          {navigationItems.map(({ label, icon: Icon }) => <li key={label} className="pd-dock-nav__cell"><button type="button" className="pd-dock-nav__item" aria-current={label === "Categories" ? "page" : undefined}><Icon className="pd-dock-nav__icon" size={24} strokeWidth={1.5} /><span className="pd-dock-nav__label">{label}</span></button></li>)}
        </ul>
      </nav>
    </div>
  );
}
