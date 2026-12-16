"use client";

import { MobileBottomDock } from "@/components/layout/mobile-bottom-dock";
import { MobileFooter } from "@/components/layout/mobile-footer";
import { MobileHeader } from "@/components/layout/mobile-header";
import { ConfiguratorSteps } from "@/components/pdp/configurator-steps";
import { EditorTrays, SimulatedKeyboard, TextEntryBar } from "@/components/pdp/editor-trays";
import { ListingPlaceholder } from "@/components/pdp/listing-placeholder";
import { MobilePreviewBand } from "@/components/pdp/mobile-preview-band";
import { usePdp } from "@/components/pdp/pdp-provider";
import { PdpSheets } from "@/components/pdp/pdp-sheets";
import { ProductGallery } from "@/components/pdp/product-gallery";
import { ProductSections } from "@/components/pdp/product-sections";

export function PdpScreen() {
  const { scrollContainerRef, isOnListingPage, activeSheet, activeTray, toastMessage, isEditing } = usePdp();
  return (
    <div className="pd-pdp-screen" data-listing={isOnListingPage} data-editing={isEditing}>
      <ListingPlaceholder />
      <main className="pd-pdp-page" inert={isOnListingPage}>
        <div className="pd-pdp-mobile-scroll-track" ref={scrollContainerRef} data-locked={Boolean(activeSheet || activeTray)}>
          <div>
            <p className="pd-site-announcement-bar">Free digital proof · No minimum · Ships in 2–5 days</p>
            <MobileHeader />
            <ProductGallery />
            <ConfiguratorSteps />
            <ProductSections />
            <MobileFooter />
          </div>
        </div>
        <MobilePreviewBand />
      </main>
      <EditorTrays />
      <PdpSheets />
      <MobileBottomDock />
      <TextEntryBar />
      <SimulatedKeyboard />
      <p className="pd-toast" role="status" data-visible={Boolean(toastMessage)}>{toastMessage}</p>
    </div>
  );
}
