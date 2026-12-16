"use client";

import { Images, Maximize, Minus, Plus, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { PdImage } from "@/components/ui/pd-image";
import type { ArtworkElement } from "@/lib/pdp/types";

/**
 * A stand-in for the 3D viewer on the live site, which renders a real model from the catalog API.
 * The tumbler is a plain cylinder, so turning it only changes where the print sits: the body photo
 * can stay put while the print area wraps around it. Good enough to show the interaction and hand
 * it over; production should swap this for the real model.
 */

const DEGREES_PER_PIXEL = 0.45;
const SMALLEST_ZOOM = 1;
const LARGEST_ZOOM = 2.6;
const ZOOM_STEP = 0.4;
const SIDE_ANGLES: Record<string, number> = { front: 0, right: 90, back: 180, left: -90 };
const FRICTION = 0.94;
const SMALLEST_MOMENTUM = 0.08;

const limit = (amount: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, amount));
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
/** Wraps any angle into -180..180 so the shortest way round always wins. */
const normalizeAngle = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;

function ArtworkContent({ element }: { element: ArtworkElement }) {
  if (element.kind === "logo") return <PdImage src="pdp/promodash-logo.svg" alt="" className="pd-artwork-logo" />;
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

/** One printable face, wrapped onto the curve of the tumbler at the angle it is turned to. */
function WrappedFace({ sideAngle, spin, elements }: { sideAngle: number; spin: number; elements: ArtworkElement[] }) {
  const angle = normalizeAngle(sideAngle - spin);
  const facing = Math.cos(toRadians(angle));
  if (facing <= 0.06) return null;
  const style: CSSProperties = {
    transform: `translateX(${Math.sin(toRadians(angle)) * 46}%) scaleX(${facing})`,
    opacity: Math.min(1, facing * 1.5),
  };
  return (
    <div className="pd-spin-face" style={style} data-empty={elements.length === 0}>
      {elements.map((element) => (
        <div
          key={element.id} className="pd-artwork-element" data-kind={element.kind}
          style={{
            left: `${50 + element.horizontalPosition * 100}%`, top: `${50 + element.verticalPosition * 100}%`,
            transform: `translate(-50%, -50%) rotate(${element.rotation}deg)`,
            width: element.kind === "logo" ? `${element.scale * 82}%` : undefined,
            zoom: element.kind === "text" ? element.scale : undefined,
          }}
        >
          <ArtworkContent element={element} />
        </div>
      ))}
    </div>
  );
}

export function ProductSpin({ onViewPhotos }: { onViewPhotos: () => void }) {
  const { selection, activeSide } = usePdp();
  const [spin, setSpin] = useState(SIDE_ANGLES[activeSide] ?? 0);
  const [zoom, setZoom] = useState(SMALLEST_ZOOM);
  const [isTurning, setIsTurning] = useState(false);
  const drag = useRef<{ lastX: number; velocity: number } | null>(null);
  const momentumFrame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(momentumFrame.current), []);

  const beginTurn = (event: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(momentumFrame.current);
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* capture is optional */ }
    drag.current = { lastX: event.clientX, velocity: 0 };
    setIsTurning(true);
  };

  const continueTurn = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const movement = event.clientX - drag.current.lastX;
    drag.current = { lastX: event.clientX, velocity: movement };
    setSpin((current) => normalizeAngle(current - movement * DEGREES_PER_PIXEL));
  };

  const endTurn = () => {
    const released = drag.current;
    drag.current = null;
    setIsTurning(false);
    if (!released) return;
    // Let it keep turning and ease off, the way a real object would.
    let velocity = released.velocity;
    const glide = () => {
      velocity *= FRICTION;
      if (Math.abs(velocity) < SMALLEST_MOMENTUM) return;
      setSpin((current) => normalizeAngle(current - velocity * DEGREES_PER_PIXEL));
      momentumFrame.current = requestAnimationFrame(glide);
    };
    momentumFrame.current = requestAnimationFrame(glide);
  };

  const changeZoom = useCallback((next: number) => setZoom(limit(next, SMALLEST_ZOOM, LARGEST_ZOOM)), []);
  const resetView = useCallback(() => {
    cancelAnimationFrame(momentumFrame.current);
    setSpin(SIDE_ANGLES[activeSide] ?? 0);
    setZoom(SMALLEST_ZOOM);
  }, [activeSide]);

  const facingSide = Object.keys(SIDE_ANGLES).reduce((closest, side) =>
    Math.abs(normalizeAngle(SIDE_ANGLES[side] - spin)) < Math.abs(normalizeAngle(SIDE_ANGLES[closest] - spin)) ? side : closest, "front");

  return (
    <div className="pd-product-spin" data-turning={isTurning}>
      <div
        className="pd-product-spin-surface"
        onPointerDown={beginTurn} onPointerMove={continueTurn} onPointerUp={endTurn} onPointerCancel={endTurn}
        role="img" aria-label={`Three-dimensional view of the tumbler, turned to the ${facingSide}`}
      >
        <div className="pd-product-spin-object" style={{ transform: `translate(-50%, -50%) scale(${zoom})`, transition: isTurning ? "none" : "transform 0.22s var(--pd-ease)" }}>
          <PdImage src={`pdp/tumbler-${selection.colorId}.webp`} alt="" className="pd-product-stage-photo" />
          {/* A moving highlight so the body reads as a turning cylinder, not a flat photo. */}
          <span className="pd-product-spin-sheen" aria-hidden="true" style={{ transform: `translateX(${Math.sin(toRadians(spin)) * 30}%)` }} />
          <div className="pd-print-zone pd-spin-zone">
            {(Object.keys(SIDE_ANGLES) as (keyof typeof SIDE_ANGLES)[]).map((side) => (
              <WrappedFace
                key={side} sideAngle={SIDE_ANGLES[side]} spin={spin}
                elements={selection.artworkElements.filter((element) => element.side === side && element.wrapMode === "none")}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="pd-stage-zoom pd-spin-zoom" role="group" aria-label="Zoom the product">
        <button type="button" aria-label="Zoom in" disabled={zoom >= LARGEST_ZOOM} onClick={() => changeZoom(zoom + ZOOM_STEP)}><Plus size={16} strokeWidth={1.75} /></button>
        <button type="button" aria-label="Zoom out" disabled={zoom <= SMALLEST_ZOOM} onClick={() => changeZoom(zoom - ZOOM_STEP)}><Minus size={16} strokeWidth={1.75} /></button>
        <button type="button" aria-label="Fit the product to the frame" disabled={zoom === SMALLEST_ZOOM} onClick={() => changeZoom(SMALLEST_ZOOM)}><Maximize size={15} strokeWidth={1.75} /></button>
      </div>

      <button type="button" className="pd-spin-reset" aria-label="Turn it back to the front" onClick={resetView}><RotateCcw size={16} strokeWidth={1.75} /></button>
      <button type="button" className="pd-gallery-three-d" onClick={onViewPhotos}><Images size={20} strokeWidth={1.25} />View Photos</button>
      <p className="pd-spin-hint" aria-hidden="true">Drag to turn it · pinch or use + to zoom</p>
    </div>
  );
}
