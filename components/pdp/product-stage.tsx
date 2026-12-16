"use client";

import { Ellipsis, RotateCw, X } from "lucide-react";
import { useRef, type CSSProperties, type PointerEvent } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { PdImage } from "@/components/ui/pd-image";
import type { ArtworkElement } from "@/lib/pdp/types";

type Gesture = "move" | "resize" | "rotate";
const MOVEMENT_LIMIT = 0.4;
const limit = (amount: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, amount));

function ArtworkContent({ element }: { element: ArtworkElement }) {
  if (element.kind === "logo") return <PdImage src="pdp/promodash-logo.svg" alt="promodash-logo.svg" className="pd-artwork-logo" />;
  const textStyle: CSSProperties = {
    color: element.textColor,
    fontSize: `${element.fontSize * 0.37}cqw`,
    letterSpacing: `${element.letterSpacing * 0.4}cqw`,
    fontWeight: element.isBold ? 700 : 400,
    fontStyle: element.isItalic ? "italic" : undefined,
    textDecoration: element.isUnderlined ? "underline" : undefined,
    textAlign: element.textAlignment,
  };
  return <span className="pd-artwork-text" style={textStyle}>{element.label || "Your text"}</span>;
}

export function ProductStage({ isInteractive = false }: { isInteractive?: boolean }) {
  const { selection, activeSide, selectedElement, selectElement, startTyping, updateSelectedElement, recordCheckpoint, deleteElement, openSheet, isTypingText } = usePdp();
  const printZoneRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ type: Gesture; startX: number; startY: number; element: ArtworkElement; hasMoved: boolean } | null>(null);
  const elementsOnSide = selection.artworkElements.filter((element) => element.side === activeSide);

  const startGesture = (type: Gesture, element: ArtworkElement) => (event: PointerEvent<HTMLElement>) => {
    if (!isInteractive) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { type, startX: event.clientX, startY: event.clientY, element, hasMoved: false };
  };

  const continueGesture = (event: PointerEvent<HTMLElement>) => {
    const current = gesture.current;
    const zoneBounds = printZoneRef.current?.getBoundingClientRect();
    if (!current || !zoneBounds || current.element.id !== selectedElement?.id) return;
    const horizontalDistance = event.clientX - current.startX;
    const verticalDistance = event.clientY - current.startY;
    if (!current.hasMoved && Math.hypot(horizontalDistance, verticalDistance) < 4) return;
    if (!current.hasMoved) recordCheckpoint();
    current.hasMoved = true;
    if (current.type === "move") {
      updateSelectedElement({
        horizontalPosition: limit(current.element.horizontalPosition + horizontalDistance / zoneBounds.width, -MOVEMENT_LIMIT, MOVEMENT_LIMIT),
        verticalPosition: limit(current.element.verticalPosition + verticalDistance / zoneBounds.height, -MOVEMENT_LIMIT, MOVEMENT_LIMIT),
      }, { isLiveGesture: true });
    } else if (current.type === "resize") {
      updateSelectedElement({ scale: limit(current.element.scale + (horizontalDistance * 2) / zoneBounds.width, 0.35, 1.25) }, { isLiveGesture: true });
    } else {
      updateSelectedElement({ rotation: Math.round(limit(current.element.rotation - horizontalDistance, -180, 180)) }, { isLiveGesture: true });
    }
  };

  const endGesture = (element: ArtworkElement) => () => {
    const completedGesture = gesture.current;
    gesture.current = null;
    if (!completedGesture || completedGesture.hasMoved || completedGesture.type !== "move") return;
    if (element.id !== selectedElement?.id) selectElement(element.id);
    else if (element.kind === "text") startTyping();
  };

  return (
    <div className="pd-product-stage"><div className="pd-product-stage-object">
      <PdImage src={`pdp/tumbler-${selection.colorId}.webp`} alt="Ridgeline Insulated Tumbler" className="pd-product-stage-photo" />
      <div className="pd-print-zone" ref={printZoneRef} data-empty={elementsOnSide.length === 0}>
        {elementsOnSide.map((element) => {
          const isSelected = isInteractive && element.id === selectedElement?.id;
          if (element.wrapMode !== "none") {
            const repeatCount = element.wrapMode === "single" ? 1 : element.patternCount;
            return (
              <button key={element.id} type="button" className="pd-artwork-wrap" data-mode={element.wrapMode} style={{ top: `${50 + element.verticalPosition * 100}%` }} onClick={() => isInteractive && selectElement(element.id)} tabIndex={isInteractive ? 0 : -1} aria-label={element.label}>
                {Array.from({ length: repeatCount }, (_, copyIndex) => <span key={copyIndex}><ArtworkContent element={element} /></span>)}
              </button>
            );
          }
          return (
            <div
              key={element.id} className="pd-artwork-element" data-selected={isSelected} data-kind={element.kind}
              style={{
                left: `${50 + element.horizontalPosition * 100}%`, top: `${50 + element.verticalPosition * 100}%`,
                transform: `translate(-50%, -50%) rotate(${element.rotation}deg)`,
                width: element.kind === "logo" ? `${element.scale * 82}%` : undefined, zoom: element.kind === "text" ? element.scale : undefined,
              }}
              onPointerDown={startGesture("move", element)} onPointerMove={continueGesture} onPointerUp={endGesture(element)} onPointerCancel={endGesture(element)}
            >
              <ArtworkContent element={element} />
              {isSelected && !isTypingText && (
                <div className="pd-selection-handles" style={{ zoom: element.kind === "text" ? 1 / element.scale : undefined }}>
                  <button type="button" className="pd-selection-button pd-selection-more" aria-label="More" onPointerDown={(event) => event.stopPropagation()} onClick={() => openSheet("element-menu")}><Ellipsis size={16} className="rotate-90" /></button>
                  <button type="button" className="pd-selection-button pd-selection-delete" aria-label="Delete" onPointerDown={(event) => event.stopPropagation()} onClick={() => deleteElement(element.id)}><X size={14} /></button>
                  <span className="pd-selection-corner pd-selection-corner-left" onPointerDown={startGesture("resize", element)} onPointerMove={continueGesture} onPointerUp={endGesture(element)} />
                  <span className="pd-selection-corner pd-selection-corner-right" onPointerDown={startGesture("resize", element)} onPointerMove={continueGesture} onPointerUp={endGesture(element)} />
                  <span className="pd-selection-button pd-selection-rotate" role="img" aria-label="Rotate" onPointerDown={startGesture("rotate", element)} onPointerMove={continueGesture} onPointerUp={endGesture(element)}><RotateCw size={14} /></span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div></div>
  );
}
