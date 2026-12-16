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
const TAP_MOVEMENT_ALLOWANCE = 6;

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
function WrappedFace({ sideAngle, spin, elements, onPickArtwork }: { sideAngle: number; spin: number; elements: ArtworkElement[]; onPickArtwork: (elementId: string) => void }) {
  const angle = normalizeAngle(sideAngle - spin);
  const facing = Math.cos(toRadians(angle));
  if (facing <= 0.06) return null;
  const style: CSSProperties = {
    transform: `translateX(${Math.sin(toRadians(angle)) * 46}%) scaleX(${facing})`,
    opacity: Math.min(1, facing * 1.5),
    // A face turning away catches less light, which is what sells the curve:
    // without it two half-turned faces read as two flat panels side by side.
    filter: `brightness(${(0.72 + 0.28 * facing).toFixed(3)})`,
  };
  return (
    <div className="pd-spin-face" style={style} data-empty={elements.length === 0}>
      {elements.map((element) => (
        <div
          key={element.id} className="pd-artwork-element" data-kind={element.kind} data-tappable="true"
          role="button" tabIndex={0}
          aria-label={`Edit ${element.kind === "text" ? element.label || "your text" : "your logo"}`}
          onClick={() => onPickArtwork(element.id)}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") onPickArtwork(element.id); }}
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
  const { selection, activeSide, selectElement, setActiveSide } = usePdp();
  const [spin, setSpin] = useState(SIDE_ANGLES[activeSide] ?? 0);
  const [zoom, setZoom] = useState(SMALLEST_ZOOM);
  const [isTurning, setIsTurning] = useState(false);
  const drag = useRef<{ lastX: number; velocity: number; travelled: number; isCaptured: boolean } | null>(null);
  const momentumFrame = useRef(0);
  /** Every finger on the surface, so a second one can take over as a pinch. */
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ spread: number; zoom: number } | null>(null);

  useEffect(() => () => cancelAnimationFrame(momentumFrame.current), []);

  /** How far apart two fingers are, which is all a pinch needs. */
  const spreadOf = () => {
    const [first, second] = [...fingers.current.values()];
    if (!first || !second) return 0;
    return Math.hypot(first.x - second.x, first.y - second.y);
  };

  const beginTurn = (event: PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(momentumFrame.current);
    fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (fingers.current.size === 2) {
      // A second finger turns this into a pinch, so stop turning and remember the starting spread.
      pinch.current = { spread: spreadOf(), zoom };
      drag.current = null;
      return;
    }
    // Capture waits until the finger has really moved: see continueTurn.
    drag.current = { lastX: event.clientX, velocity: 0, travelled: 0, isCaptured: false };
    setIsTurning(true);
  };

  const continueTurn = (event: PointerEvent<HTMLDivElement>) => {
    if (fingers.current.has(event.pointerId)) fingers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch.current) {
      const spread = spreadOf();
      if (spread > 0 && pinch.current.spread > 0) changeZoom(pinch.current.zoom * (spread / pinch.current.spread));
      return;
    }
    if (!drag.current) return;
    const movement = event.clientX - drag.current.lastX;
    const travelled = drag.current.travelled + Math.abs(movement);
    // Capturing the pointer keeps the tumbler turning when the finger slides off the surface,
    // but it also sends that finger's tap to the surface instead of the artwork under it.
    // So hold off until the finger has moved far enough that this is a turn and not a tap.
    let isCaptured = drag.current.isCaptured;
    if (!isCaptured && travelled > TAP_MOVEMENT_ALLOWANCE) {
      try { event.currentTarget.setPointerCapture(event.pointerId); isCaptured = true; }
      catch { /* The pointer was already released, or is synthetic. Turning still works. */ }
    }
    drag.current = { lastX: event.clientX, velocity: movement, travelled, isCaptured };
    setSpin((current) => normalizeAngle(current - movement * DEGREES_PER_PIXEL));
  };

  const endTurn = (event: PointerEvent<HTMLDivElement>) => {
    fingers.current.delete(event.pointerId);
    if (pinch.current) {
      // Keep pinching while two fingers remain; otherwise the gesture is over.
      if (fingers.current.size >= 2) { pinch.current = { spread: spreadOf(), zoom }; return; }
      pinch.current = null;
      setIsTurning(false);
      return;
    }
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

  /**
   * Tapping a piece on the model takes them straight to editing it, on the right side.
   * This hangs off click, not pointerup, and the surface only captures the pointer once the
   * finger has moved: a captured pointer sends both to the surface instead of the artwork.
   */
  const pickArtwork = useCallback((elementId: string, side: string) => {
    // Turning the tumbler with a finger that happened to land on the artwork is not a tap.
    if ((drag.current?.travelled ?? 0) > TAP_MOVEMENT_ALLOWANCE) return;
    cancelAnimationFrame(momentumFrame.current);
    setActiveSide(side as Parameters<typeof setActiveSide>[0]);
    onViewPhotos();
    selectElement(elementId);
  }, [onViewPhotos, selectElement, setActiveSide]);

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
                onPickArtwork={(elementId) => pickArtwork(elementId, side)}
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
