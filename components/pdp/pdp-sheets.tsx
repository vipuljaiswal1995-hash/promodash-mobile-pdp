"use client";

import { Camera, Images, TextCursorInput, Truck, Type, Upload } from "lucide-react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { BulkPriceTiles } from "@/components/ui/bulk-price-tiles";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { Sheet } from "@/components/ui/sheet";
import { COMMERCE_BAR_HEIGHT } from "@/hooks/use-pdp-scroll";
import { formatPrice } from "@/lib/pdp/calculate-price";
import { printMethods, product, productColors, shippingSpeeds } from "@/lib/pdp/product-fixture";

export function PdpSheets() {
  const pdp = usePdp();
  const { activeSheet, closeSheet, selection, price, keyboard, showToast } = pdp;
  if (!activeSheet) return null;
  const method = printMethods[selection.printMethodId];
  const colorName = productColors.find((color) => color.id === selection.colorId)?.name;

  switch (activeSheet) {
    case "quantity":
      return (
        <Sheet title="Quantity" onClose={closeSheet} layer="below-dock" bottomInset={pdp.isKeyboardOpen ? keyboard.keyboardInset : COMMERCE_BAR_HEIGHT}>
          <div className="pd-quantity-sheet">
            <p className="pd-muted">Bulk pricing</p>
            <BulkPriceTiles />
            <hr />
            <p className="pd-muted">Quantity</p>
            <div className="pd-quantity-sheet-row">
              <QuantityStepper />
              <div><p><b>{formatPrice(price.orderTotal)}</b> {formatPrice(price.unitPrice)}/ea</p><span className="pd-badge-arrival"><Truck size={14} />Arrives {shippingSpeeds[selection.shippingSpeed].arrivalDate}</span></div>
            </div>
          </div>
        </Sheet>
      );
    case "upload":
      return (
        <Sheet title="Add your artwork" onClose={closeSheet}>
          <div className="pd-sheet-options">
            <button type="button" onClick={pdp.startUpload}><i><Upload size={20} strokeWidth={1.5} /></i><span><strong>Choose a file</strong>From Files, Drive or iCloud</span></button>
            <button type="button" onClick={pdp.startUpload}><i><Camera size={20} strokeWidth={1.5} /></i><span><strong>Take a photo</strong>Of a printed logo, a sketch or a sign</span></button>
            <button type="button" onClick={pdp.startUpload}><i><Images size={20} strokeWidth={1.5} /></i><span><strong>Photo library</strong>Pick an image you already have</span></button>
            <p className="pd-note text-center">JPG, PNG, SVG or PDF · up to 25 MB · we check print quality for free</p>
          </div>
        </Sheet>
      );
    case "add-text":
      return (
        <Sheet title="Add text" onClose={closeSheet}>
          <div className="pd-sheet-options">
            <p className="pd-muted">Pick how much the text needs to change between items</p>
            <button type="button" onClick={() => { closeSheet(); pdp.startTyping(); }}><i><Type size={20} strokeWidth={1.5} /></i><span><strong>Simple text</strong>Type your message</span></button>
            <button type="button" onClick={() => { closeSheet(); showToast("Variable text: see Figma ME01 to ME11"); }}><i><TextCursorInput size={20} strokeWidth={1.5} /></i><span><strong>Variable text</strong>A different name on every item</span></button>
          </div>
        </Sheet>
      );
    case "print-help":
      return (
        <Sheet title="Which print method" onClose={closeSheet}>
          <dl className="pd-sheet-list">{Object.values(printMethods).map((option) => <div key={option.name}><dt>{option.name}<span>{option.description}</span></dt><dd>{formatPrice(option.price)} /ea</dd></div>)}</dl>
        </Sheet>
      );
    case "price-breakdown": {
      const sideNames = [...new Set(selection.artworkElements.map((element) => element.side))];
      return (
        <Sheet title="What you’re paying for" onClose={closeSheet}>
          <dl className="pd-sheet-list">
            <div><dt>Tumbler · {selection.size}</dt><dd>{formatPrice(price.basePrice)} /ea</dd></div>
            {sideNames.map((side, sideIndex) => <div key={side}><dt>{sideIndex === 0 ? `${method.name} print` : "Extra side"} · {side[0].toUpperCase() + side.slice(1)}</dt><dd>{formatPrice(method.price)} /ea</dd></div>)}
            <div><dt>Set-up</dt><dd>Included</dd></div><div><dt>Digital proof</dt><dd>Free</dd></div>
            <div data-total="true"><dt>Per piece</dt><dd>{formatPrice(price.unitPrice)} /ea</dd></div>
          </dl>
          <div className="pd-sheet-actions"><button type="button" className="pd-button pd-button-secondary" onClick={closeSheet}>Close</button></div>
        </Sheet>
      );
    }
    case "added-to-cart":
      return (
        <Sheet title="Added to cart" onClose={closeSheet}>
          <div className="pd-sheet-actions">
            <p className="pd-muted">{product.name} · {selection.size}</p>
            <p className="pd-muted">{[colorName, price.printedSides ? method.name : "No artwork", `${selection.quantity.toLocaleString("en-US")} ${selection.quantity === 1 ? "pc" : "pcs"}`, formatPrice(price.orderTotal)].join(" · ")}</p>
            <button type="button" className="pd-button pd-button-primary" onClick={() => { closeSheet(); showToast("The cart opens from here"); }}>Go to cart</button>
            <button type="button" className="pd-button pd-button-secondary" onClick={() => { closeSheet(); pdp.openStep(2); }}>Keep designing</button>
          </div>
        </Sheet>
      );
    case "printed-sample":
      return (
        <Sheet title="Order one printed sample first?" onClose={closeSheet}>
          <div className="pd-sheet-actions">
            <p className="pd-muted">One tumbler with your exact design, $12, arrives in 5 days. The cost comes off your full order when you place it.</p>
            <button type="button" className="pd-button pd-button-primary" onClick={() => { closeSheet(); showToast("The sample order opens from here"); }}>Order the sample</button>
            <button type="button" className="pd-button pd-button-secondary" onClick={closeSheet}>Skip</button>
          </div>
        </Sheet>
      );
    case "leave-page":
      return (
        <Sheet title="Leave this page?" onClose={closeSheet}>
          <div className="pd-sheet-actions">
            <p className="pd-muted">Your design is saved to this product, so you can pick it back up from here. Nothing is lost.</p>
            <button type="button" className="pd-button pd-button-primary" onClick={closeSheet}>Stay here</button>
            <button type="button" className="pd-button pd-button-secondary" onClick={pdp.leaveToListing}>Leave</button>
          </div>
        </Sheet>
      );
    case "element-menu":
      return (
        <Sheet title={pdp.selectedElement?.label || "Artwork"} onClose={closeSheet}>
          <div className="pd-sheet-menu">
            <button type="button" onClick={() => { closeSheet(); showToast("Rename: see Figma MI03"); }}>Rename</button>
            <button type="button" onClick={pdp.duplicateSelectedElement}>Duplicate</button>
            <button type="button" onClick={() => pdp.moveSelectedElement("front")}>To front</button>
            <button type="button" onClick={() => pdp.moveSelectedElement("back")}>To back</button>
            <button type="button" data-tone="danger" onClick={() => pdp.selectedElement && pdp.deleteElement(pdp.selectedElement.id)}>Delete</button>
            <button type="button" onClick={closeSheet}>Cancel</button>
          </div>
        </Sheet>
      );
  }
}
