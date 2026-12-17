"use client";

import { ArrowRight, Bookmark, Check, ChevronDown, Ellipsis, GripVertical, ShieldCheck, TriangleAlert, Truck, Type, Upload } from "lucide-react";
import type { ReactNode } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { stepTitles } from "@/components/pdp/mobile-preview-band";
import { BulkPriceTiles } from "@/components/ui/bulk-price-tiles";
import { PdImage } from "@/components/ui/pd-image";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { formatPrice } from "@/lib/pdp/calculate-price";
import { printMethods, product, productColors, productSizes, shippingSpeeds } from "@/lib/pdp/product-fixture";
import type { PrintMethodId, PrintSide, ShippingSpeed, StepNumber } from "@/lib/pdp/types";

const rowTitles = ["Color & size", "Artwork", "Print method", "Shipping", "Quantity & order"];
const printSides: PrintSide[] = ["front", "back", "left", "right"];
const capitalise = (word: string) => word[0].toUpperCase() + word.slice(1);

function StepCard({ step, summary, aside, children }: { step: StepNumber; summary: string; aside?: ReactNode; children: ReactNode }) {
  const { activeStep, openStep } = usePdp();
  const isOpen = activeStep === step;
  const isDone = activeStep > step;
  return (
    <section className="pd-pdp-step" data-open={isOpen} data-pdp-marker={`step-${step}`}>
      {isOpen ? (
        <div className="pd-pdp-step-header"><span className="pd-pdp-step-number" data-state="current">{step}</span><h3>{stepTitles[step - 1]}</h3>{aside}</div>
      ) : (
        <button type="button" className="pd-pdp-step-header" aria-expanded={false} onClick={() => openStep(step)}>
          <span className="pd-pdp-step-number" data-state={isDone ? "done" : "next"}>{isDone ? <Check size={14} /> : step}</span>
          <h3>{rowTitles[step - 1]}</h3><span className="pd-pdp-step-summary">{summary}</span><ChevronDown size={18} strokeWidth={1.5} />
        </button>
      )}
      {isOpen && <div className="pd-pdp-step-body">{children}</div>}
    </section>
  );
}

function NextButton({ step, label }: { step: StepNumber; label: string }) {
  const { openStep } = usePdp();
  return <button type="button" className="pd-button pd-button-secondary pd-button-sm" onClick={() => openStep(step)}>Next · {label}<ArrowRight size={16} strokeWidth={1.5} /></button>;
}

function ColorAndSizeStep() {
  const { selection, updateSelection, showToast } = usePdp();
  const size = productSizes.find((option) => option.label === selection.size) ?? productSizes[2];
  return (
    <>
      <div className="pd-stack-12">
        <p className="pd-option-label"><b>Color</b> {productColors.find((color) => color.id === selection.colorId)?.name}</p>
        <div className="pd-swatches">
          {productColors.map((color) => <button key={color.id} type="button" className="pd-swatch" aria-label={color.name} aria-pressed={color.id === selection.colorId} onClick={() => updateSelection({ colorId: color.id })}><span style={{ background: color.hex }} /></button>)}
        </div>
        <button type="button" className="pd-split-toggle" role="switch" aria-checked={false} onClick={() => showToast("Split colors: see Figma MA05 to MA09")}>
          <i /><span><strong>Split this order across colors</strong>Same artwork, same price per piece. Quantities combine for bulk pricing.</span>
        </button>
      </div>
      <hr />
      <div className="pd-stack-12">
        <p className="pd-option-label"><b>Size</b> {size.label} · Holds {size.capacity}</p>
        <div className="pd-size-tiles">
          {productSizes.map((option) => <button key={option.label} type="button" className="pd-select-tile" disabled={!option.isInStock} aria-pressed={option.label === selection.size} onClick={() => updateSelection({ size: option.label })}>{option.label}</button>)}
        </div>
        <p className="pd-note">40 oz back in stock Oct 3</p>
      </div>
      <NextButton step={2} label="Add your artwork" />
    </>
  );
}

function ArtworkStep() {
  const { selection, activeSide, setActiveSide, openSheet, uploadProgress, cancelUpload, selectElement, selectedElement, endEditing, isEditing, showToast } = usePdp();
  const elementsOnSide = selection.artworkElements.filter((element) => element.side === activeSide);
  const changeSide = (side: PrintSide) => {
    setActiveSide(side);
    if (isEditing && side !== activeSide) endEditing();
  };
  return (
    <>
      <div className="pd-stack-8">
        <div className="pd-side-tiles">{printSides.map((side) => <button key={side} type="button" className="pd-select-tile" aria-pressed={side === activeSide} onClick={() => changeSide(side)}>{capitalise(side)}</button>)}</div>
        <p className="pd-note">Base price covers one side – Each additional side costs the same.</p>
      </div>
      {uploadProgress !== null && (
        <div className="pd-upload-progress" role="status">
          <p><strong>promodash-logo.svg</strong><button type="button" onClick={cancelUpload}>Cancel</button></p>
          <div><span style={{ width: `${uploadProgress}%` }} /></div>
          <p>{uploadProgress}% · {((2.2 * uploadProgress) / 100).toFixed(1)} MB of 2.2 MB</p>
        </div>
      )}
      {elementsOnSide.length === 0 ? (
        <>
          {uploadProgress === null && <button type="button" className="pd-upload-drop" onClick={() => openSheet("upload")}><Upload size={26} strokeWidth={1.25} />Tap to upload your artwork</button>}
          <p className="pd-note text-center">JPG, PNG, SVG or PDF · up to 25 MB · we check print quality for free</p>
          <p className="pd-or"><span>or</span></p>
          <div className="pd-stack-4">
            <button type="button" className="pd-action-row" onClick={() => openSheet("add-text")}><i><Type size={16} /></i><span><strong>Add text</strong>A name, date or slogan</span></button>
            <button type="button" className="pd-action-row" onClick={() => showToast("Saved designs: see Figma MB11")}><i><Bookmark size={16} /></i><span><strong>Saved designs</strong>3 designs from past orders</span></button>
          </div>
        </>
      ) : (
        <div className="pd-stack-8">
          <p className="pd-note">On the {activeSide} · {elementsOnSide.length} {elementsOnSide.length === 1 ? "design" : "designs"}</p>
          {elementsOnSide.map((element) => (
            <div key={element.id} className="pd-artwork-row" data-selected={element.id === selectedElement?.id}>
              <button type="button" onClick={() => selectElement(element.id)}>
                <GripVertical size={16} /><i>{element.kind === "logo" ? <PdImage src="pdp/promodash-logo.svg" /> : "Aa"}</i>
                <span><strong>{element.label || "Your text"}</strong>{capitalise(activeSide)} · {element.kind === "logo" ? "Vector · fits the print area" : `Bricolage Grotesque · ${element.fontSize} pt`}</span>
              </button>
              <button type="button" className="pd-icon-button" aria-label={`More for ${element.label}`} onClick={() => { selectElement(element.id); openSheet("element-menu"); }}><Ellipsis size={20} /></button>
            </div>
          ))}
          <div className="pd-artwork-more">
            <button type="button" onClick={() => openSheet("upload")}><Upload size={15} />Upload more</button>
            <button type="button" onClick={() => openSheet("add-text")}><Type size={15} />Add text</button>
            <button type="button" onClick={() => showToast("Saved designs: see Figma MB11")}><Bookmark size={15} />Saved (3)</button>
          </div>
        </div>
      )}
      <p className="pd-note pd-note-icon"><ShieldCheck size={16} strokeWidth={1.5} />{elementsOnSide.length ? "Drag the logo on the preview to move it, pull a corner to resize. A real person checks the file and you approve a free digital proof before printing." : "A real person checks every file. You'll approve a free digital proof before anything prints — or skip artwork for now and add it later."}</p>
      <NextButton step={3} label="Pick a print method" />
    </>
  );
}

function PrintMethodStep() {
  const { selection, updateSelection } = usePdp();
  return (
    <>
      <p className="pd-muted">Full color keeps every color in your logo. Switch any time — the price updates below.</p>
      <div className="pd-radio-cards" role="radiogroup" aria-label="Print method">
        {(Object.keys(printMethods) as PrintMethodId[]).map((printMethodId) => {
          const method = printMethods[printMethodId];
          const isSelected = printMethodId === selection.printMethodId;
          return (
            <div key={printMethodId} className="pd-radio-card" data-selected={isSelected}>
              {printMethodId === "full-color" && <em>RECOMMENDED FOR YOUR LOGO</em>}
              <button type="button" role="radio" aria-checked={isSelected} onClick={() => updateSelection({ printMethodId })}><i /><span><strong>{method.name}</strong>{method.description}</span><b>{formatPrice(method.price)} /ea</b></button>
              {isSelected && printMethodId === "full-color" && selection.colorId === "sunset-orange" && <p className="pd-radio-card-warning"><TriangleAlert size={14} />Colors may shift a little on orange — we flag it on your free proof</p>}
            </div>
          );
        })}
      </div>
      <NextButton step={4} label="Choose shipping" />
    </>
  );
}

function ShippingStep() {
  const { selection, updateSelection } = usePdp();
  return (
    <>
      <p className="pd-muted">Delivery dates include proof approval and production. Standard shipping is free on every order.</p>
      <div className="pd-radio-cards" role="radiogroup" aria-label="Shipping">
        {(Object.keys(shippingSpeeds) as ShippingSpeed[]).map((shippingSpeed) => {
          const speed = shippingSpeeds[shippingSpeed];
          const isSelected = shippingSpeed === selection.shippingSpeed;
          return (
            <div key={shippingSpeed} className="pd-radio-card" data-selected={isSelected}>
              {shippingSpeed === "priority" && <em data-align="left">RECOMMENDED</em>}
              <button type="button" role="radio" aria-checked={isSelected} onClick={() => updateSelection({ shippingSpeed })}><i /><span><strong>{speed.name}</strong>Arrives {speed.arrivalDate}</span><b>{speed.price ? `+ ${formatPrice(speed.price)}` : "Free"}</b></button>
              {shippingSpeed === "priority" && <p className="pd-radio-card-note"><Truck size={16} strokeWidth={1.5} />Arrives 7 days earlier for only $3.99 extra</p>}
            </div>
          );
        })}
      </div>
      <NextButton step={5} label="Quantity & order" />
    </>
  );
}

function QuantityAndOrderStep() {
  const { selection, price, submitAddToCart, isAddingToCart, openSheet } = usePdp();
  const method = printMethods[selection.printMethodId];
  const printedSideNames = [...new Set(selection.artworkElements.map((element) => element.side))].join(" + ");
  const isBelowMinimum = price.piecesBelowMinimum > 0;
  return (
    <>
      <div className="pd-quantity-line"><span>I'd like</span><QuantityStepper /><span>printed</span></div>
      <p className="pd-note">Order 1 or 10,000 — the price per piece drops as you go.</p>
      <div className="pd-stack-8"><p className="pd-option-label"><b>Bulk pricing</b> base price per piece</p><BulkPriceTiles /></div>
      <hr />
      <div className="pd-order-summary">
        <h4>Your order</h4>
        <p className="pd-note">{[productColors.find((color) => color.id === selection.colorId)?.name, selection.size, selection.artworkElements[0]?.label ?? "No artwork", ...(price.printedSides ? [method.name] : []), `${shippingSpeeds[selection.shippingSpeed].name} shipping`].join(" · ")}</p>
        <dl>
          <div><dt>{product.shortName} – {selection.size} × {selection.quantity.toLocaleString("en-US")}</dt><dd>{formatPrice(price.productTotal)}</dd></div>
          {price.printedSides > 0 && <div><dt>{method.name} print · {printedSideNames}</dt><dd>{formatPrice(price.printTotal)}</dd></div>}
          <div><dt>Shipping · {shippingSpeeds[selection.shippingSpeed].name}</dt><dd>{price.shippingTotal ? formatPrice(price.shippingTotal) : "Free"}</dd></div>
          <div><dt>Digital proof + setup</dt><dd>Included</dd></div>
        </dl>
        <button type="button" className="pd-order-total" aria-label="See what you're paying for" onClick={() => openSheet("price-breakdown")}><span><strong>Total</strong>{formatPrice(price.unitPrice)} /ea · tax at checkout</span><b>{formatPrice(price.orderTotal)}</b></button>
      </div>
      {isBelowMinimum && <p className="pd-radio-card-warning" role="alert"><TriangleAlert size={14} />{method.name} starts at {method.minimumQuantity} units — add {price.piecesBelowMinimum} more, or switch method</p>}
      <button type="button" className="pd-button pd-button-primary" data-pdp-marker="inline-add-to-cart" disabled={isBelowMinimum} aria-busy={isAddingToCart} onClick={submitAddToCart}>{isAddingToCart ? "Adding…" : isBelowMinimum ? "Add to cart" : `Add to cart · ${formatPrice(price.orderTotal)}`}</button>
      <button type="button" className="pd-button pd-button-secondary" onClick={() => openSheet("printed-sample")}>Try a printed sample first · $12</button>
      <p className="pd-note text-center">Your free digital proof arrives Thu, Sep 17 — nothing prints until you approve it.</p>
    </>
  );
}

export function ConfiguratorSteps() {
  const { selection, price, openSheet, chrome } = usePdp();
  // The big preview fills the screen whether or not a piece is selected right now.
  const isPreviewBig = chrome.previewBand.mode === "enlarged";
  const method = printMethods[selection.printMethodId];
  const shipping = shippingSpeeds[selection.shippingSpeed];
  const firstElement = selection.artworkElements[0];
  const colorName = productColors.find((color) => color.id === selection.colorId)?.name;
  return (
    <div className="pd-pdp-steps" data-pdp-marker="steps">
      {/* The big preview fills the screen with the product, so the settled colour row stands
          aside and the artwork step leads: see scrollToEditingPosition, which scrolls to step 2. */}
      {!isPreviewBig && <StepCard step={1} summary={`${colorName} · ${selection.size}`}><ColorAndSizeStep /></StepCard>}
      <StepCard step={2} summary={firstElement ? `${firstElement.label} · ${capitalise(firstElement.side)}` : "No artwork yet"}><ArtworkStep /></StepCard>
      <StepCard step={3} summary={firstElement ? `${method.name} · ${formatPrice(method.price)} /ea` : "After artwork"} aside={<button type="button" className="pd-link" onClick={() => openSheet("print-help")}>Need help?</button>}><PrintMethodStep /></StepCard>
      <StepCard step={4} summary={`${shipping.name} · ${shipping.shortDate}`} aside={<span className="pd-badge pd-badge-success">ARRIVES {shipping.arrivalDate.toUpperCase()}</span>}><ShippingStep /></StepCard>
      <StepCard step={5} summary={`${selection.quantity.toLocaleString("en-US")} printed · ${formatPrice(price.orderTotal)}`} aside={<span className="pd-badge pd-badge-info">NO MINIMUM</span>}><QuantityAndOrderStep /></StepCard>
    </div>
  );
}
