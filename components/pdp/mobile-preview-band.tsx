"use client";

import { AlignCenter, Maximize2, Minimize2, Redo2, Undo2, WrapText } from "lucide-react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { ProductStage } from "@/components/pdp/product-stage";
import { printMethods, productColors, shippingSpeeds } from "@/lib/pdp/product-fixture";
import type { EditorTray } from "@/lib/pdp/types";

export const stepTitles = ["Choose color & size", "Add your artwork", "Pick a print method", "Choose shipping", "Quantity & order"];

function ProgressSegments() {
  const { activeStep } = usePdp();
  return (
    <div className="pd-pdp-mobile-preview-band-segments" aria-hidden="true">
      {stepTitles.map((title, index) => (
        <span key={title} className="pd-pdp-mobile-preview-band-segment" data-state={index + 1 < activeStep ? "done" : index + 1 === activeStep ? "current" : "next"} />
      ))}
    </div>
  );
}

function ElementToolbar() {
  const { selectedElement, activeTray, openTray } = usePdp();
  if (!selectedElement) return null;
  const isText = selectedElement.kind === "text";
  const tools: { tray: EditorTray; label: string; glyph: React.ReactNode; isDisabled?: boolean }[] = [
    ...(isText ? [{ tray: "font" as const, label: "Font", glyph: <b>Aa</b> }] : []),
    { tray: "color", label: "Color", glyph: <i className="pd-toolbar-color" style={{ background: isText ? selectedElement.textColor : undefined }} />, isDisabled: !isText },
    { tray: "position", label: "Align", glyph: <AlignCenter size={20} strokeWidth={1.5} /> },
    { tray: "wrap", label: `Wrap · ${selectedElement.wrapMode === "none" ? "Off" : "On"}`, glyph: <WrapText size={20} strokeWidth={1.5} /> },
  ];
  return (
    <div className="pd-element-toolbar" role="toolbar" aria-label="Artwork tools">
      {tools.map((tool) => (
        <button key={tool.tray} type="button" disabled={tool.isDisabled} aria-pressed={activeTray === tool.tray} onClick={() => openTray(activeTray === tool.tray ? null : tool.tray)}>
          <span>{tool.glyph}</span>{tool.label}
        </button>
      ))}
    </div>
  );
}

export function MobilePreviewBand() {
  const { chrome, activeStep, selection, isTypingText, canUndo, canRedo, undo, redo, togglePreviewSize, enlargedStageHeight } = usePdp();
  const { mode } = chrome.previewBand;
  const colorName = productColors.find((color) => color.id === selection.colorId)?.name;
  const artworkCount = selection.artworkElements.length;
  const artworkSummary = artworkCount === 0 ? "No artwork" : `${artworkCount} ${artworkCount === 1 ? (selection.artworkElements[0].kind === "logo" ? "logo" : "text") : "designs"}`;
  const shipping = shippingSpeeds[selection.shippingSpeed];
  const secondLine = artworkCount
    ? `${printMethods[selection.printMethodId].name} · ${shipping.name} · Qty ${selection.quantity}`
    : `${shipping.name} · ${shipping.shortDate} · Qty ${selection.quantity}`;

  return (
    <div className="pd-pdp-mobile-preview-band" data-mode={mode} inert={mode === "hidden"} style={{ "--pd-enlarged-stage": `${enlargedStageHeight}px` } as React.CSSProperties}>
      <div className="pd-pdp-mobile-preview-band-copy" inert={mode !== "compact"}>
        <div className="pd-pdp-mobile-preview-band-label-row">
          <p className="pd-pdp-mobile-preview-band-step">STEP {activeStep} OF 5</p>
          <button type="button" className="pd-pdp-mobile-preview-band-expand" aria-label="Enlarge preview" onClick={togglePreviewSize}><Maximize2 size={16} strokeWidth={1.5} /></button>
        </div>
        <p className="pd-pdp-mobile-preview-band-title">{stepTitles[activeStep - 1]}</p>
        <ProgressSegments />
        <p className="pd-pdp-mobile-preview-band-summary">{colorName} · {selection.size} · {artworkSummary}<br />{secondLine}</p>
      </div>
      <div className="pd-pdp-mobile-preview-band-stage" role={mode === "compact" ? "button" : undefined} tabIndex={mode === "compact" ? 0 : -1} aria-label={mode === "compact" ? "Enlarge preview" : undefined} onClick={mode === "compact" ? togglePreviewSize : undefined} onKeyDown={(event) => mode === "compact" && event.key === "Enter" && togglePreviewSize()}>
        <ProductStage isInteractive={mode === "enlarged"} />
        <div className="pd-pdp-mobile-preview-band-controls" inert={mode !== "enlarged"}>
          <div className="pd-history-buttons">
            <button type="button" aria-label="Undo" disabled={!canUndo} onClick={undo}><Undo2 size={20} strokeWidth={1.5} /></button>
            <button type="button" aria-label="Redo" disabled={!canRedo} onClick={redo}><Redo2 size={20} strokeWidth={1.5} /></button>
          </div>
          <button type="button" className="pd-pdp-mobile-preview-band-minimise" onClick={togglePreviewSize}><Minimize2 size={16} strokeWidth={1.5} />Minimise</button>
          {!isTypingText && <ElementToolbar />}
        </div>
      </div>
      <div className="pd-pdp-mobile-preview-band-strip" inert={mode !== "enlarged"}>
        <p className="pd-pdp-mobile-preview-band-step">STEP {activeStep} OF 5 &nbsp;·&nbsp; {stepTitles[activeStep - 1].toUpperCase()}</p>
        <ProgressSegments />
      </div>
    </div>
  );
}
