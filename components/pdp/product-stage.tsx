"use client";

import { Ellipsis, Maximize, Minus, Plus, RotateCw, X } from "lucide-react";
import { useCallback, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from "react";
import { usePdp } from "@/components/pdp/pdp-provider";
import { playHaptic } from "@/lib/pdp/haptics";
import { PdImage } from "@/components/ui/pd-image";
import type { ArtworkElement } from "@/lib/pdp/types";

type ArtworkGestureType = "move" | "resize" | "rotate" | "pinch";

const MOVEMENT_LIMIT = 0.4;
const SMALLEST_ARTWORK_SCALE = 0.35;
const LARGEST_ARTWORK_SCALE = 1.25;
const SMALLEST_STAGE_ZOOM = 1;
const LARGEST_STAGE_ZOOM = 3;
const STAGE_ZOOM_STEP = 0.5;
const DOUBLE_TAP_WINDOW = 320;
const TAP_MOVEMENT_ALLOWANCE = 4;
const SNAP_THRESHOLD = 0.022;
/** How far one arrow key press moves a piece, and how far with Shift held. */
const NUDGE_STEP = 0.01;
const LARGE_NUDGE_STEP = 0.05;
const ROTATION_SNAP_THRESHOLD = 6;
const ROTATION_SNAP_ANGLES = [-180, -135, -90, -45, 0, 45, 90, 135, 180];

const limit = (amount: number, minimum: number, maximum: number) => Math.min(maximum, Math.max(minimum, amount));
const distanceBetween = (first: PointerPosition, second: PointerPosition) => Math.hypot(second.x - first.x, second.y - first.y);
const angleBetween = (first: PointerPosition, second: PointerPosition) =>
  (Math.atan2(second.y - first.y, second.x - first.x) * 180) / Math.PI;
const midpointBetween = (first: PointerPosition, second: PointerPosition) => ({ x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 });

/** Pulls a value to a round number when it is already close, so edges and centres feel magnetic. */
const snapTo = (value: number, target: number, threshold: number) => (Math.abs(value - target) < threshold ? target : value);
const snapRotation = (degrees: number) =>
  ROTATION_SNAP_ANGLES.find((angle) => Math.abs(degrees - angle) < ROTATION_SNAP_THRESHOLD) ?? degrees;

/** Pointer capture keeps a finger bound to the element it started on, but it is allowed to fail. */
function capturePointer(event: PointerEvent<HTMLElement>) {
  try {
    event.currentTarget.setPointerCapture(event.pointerId);
  } catch {
    // The pointer was already released, or is synthetic. The gesture still works without capture.
  }
}

interface PointerPosition {
  x: number;
  y: number;
}

interface ArtworkGesture {
  type: ArtworkGestureType;
  element: ArtworkElement;
  startX: number;
  startY: number;
  startDistance: number;
  startAngle: number;
  hasMoved: boolean;
}

interface StageGesture {
  startDistance: number;
  startZoom: number;
  startPan: PointerPosition;
  startMidpoint: PointerPosition;
  hasMoved: boolean;
}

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

export function ProductStage({
  isInteractive = false,
  isTapToEdit = false,
  canZoomProduct,
}: {
  /** Drag, pinch and rotate the artwork itself. The big preview only. */
  isInteractive?: boolean;
  /** A plain tap on a piece of artwork opens the big preview with it selected. */
  isTapToEdit?: boolean;
  /** Pinch, pan and double tap to zoom the product. Defaults to wherever artwork can be manipulated. */
  canZoomProduct?: boolean;
}) {
  const {
    selection, activeSide, selectedElement, selectElement, startTyping, updateSelectedElement,
    recordCheckpoint, deleteElement, openSheet, isTypingText, deselectElement,
  } = usePdp();

  const printZoneRef = useRef<HTMLDivElement>(null);
  const artworkPointers = useRef(new Map<number, PointerPosition>());
  const stagePointers = useRef(new Map<number, PointerPosition>());
  const artworkGesture = useRef<ArtworkGesture | null>(null);
  const stageGesture = useRef<StageGesture | null>(null);
  const lastTap = useRef({ time: 0, elementId: "" });

  const canZoom = canZoomProduct ?? isInteractive;
  const [stageZoom, setStageZoom] = useState(1);
  const [stagePan, setStagePan] = useState<PointerPosition>({ x: 0, y: 0 });
  const [activeGuides, setActiveGuides] = useState({ horizontal: false, vertical: false });
  // A second finger means a pinch, not a swipe across the photos.
  const [isGesturing, setIsGesturing] = useState(false);
  const latchedGuides = useRef({ horizontal: false, vertical: false });

  const elementsOnSide = selection.artworkElements.filter((element) => element.side === activeSide);
  const isZoomed = stageZoom > SMALLEST_STAGE_ZOOM;

  const resetStageView = useCallback(() => {
    setStageZoom(SMALLEST_STAGE_ZOOM);
    setStagePan({ x: 0, y: 0 });
  }, []);

  /** Keeps the product from being dragged entirely off its own frame. */
  const limitPan = useCallback((pan: PointerPosition, zoom: number) => {
    const bounds = printZoneRef.current?.closest(".pd-product-stage")?.getBoundingClientRect();
    const reach = bounds ? ((zoom - 1) * Math.max(bounds.width, bounds.height)) / 2 : 0;
    return { x: limit(pan.x, -reach, reach), y: limit(pan.y, -reach, reach) };
  }, []);

  const changeStageZoom = useCallback((nextZoom: number) => {
    const clamped = limit(nextZoom, SMALLEST_STAGE_ZOOM, LARGEST_STAGE_ZOOM);
    setStageZoom(clamped);
    setStagePan((current) => (clamped === SMALLEST_STAGE_ZOOM ? { x: 0, y: 0 } : limitPan(current, clamped)));
  }, [limitPan]);

  // ---------------------------------------------------------------- artwork

  const beginArtworkGesture = (type: ArtworkGestureType, element: ArtworkElement) => (event: PointerEvent<HTMLElement>) => {
    if (!isInteractive) return;
    event.stopPropagation();
    // Register the finger first: capture is a nicety and is allowed to fail.
    artworkPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    capturePointer(event);

    const [first, second] = [...artworkPointers.current.values()];
    const isPinch = type === "move" && artworkPointers.current.size === 2;
    artworkGesture.current = {
      type: isPinch ? "pinch" : type,
      element,
      startX: event.clientX,
      startY: event.clientY,
      startDistance: isPinch ? distanceBetween(first, second) : 0,
      startAngle: isPinch ? angleBetween(first, second) : 0,
      hasMoved: false,
    };
    if (isPinch && element.id === selectedElement?.id) recordCheckpoint();
  };

  const continueArtworkGesture = (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    const gesture = artworkGesture.current;
    const zoneBounds = printZoneRef.current?.getBoundingClientRect();
    if (!gesture || !zoneBounds || gesture.element.id !== selectedElement?.id) return;
    if (artworkPointers.current.has(event.pointerId)) artworkPointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (gesture.type === "pinch" && artworkPointers.current.size >= 2) {
      const [first, second] = [...artworkPointers.current.values()];
      const spread = distanceBetween(first, second);
      if (!gesture.startDistance) return;
      gesture.hasMoved = true;
      const rawScale = gesture.element.scale * (spread / gesture.startDistance);
      const turn = angleBetween(first, second) - gesture.startAngle;
      updateSelectedElement({
        scale: limit(rawScale, SMALLEST_ARTWORK_SCALE, LARGEST_ARTWORK_SCALE),
        rotation: Math.round(snapRotation(limit(gesture.element.rotation + turn, -180, 180))),
      }, { isLiveGesture: true });
      return;
    }

    const horizontalDistance = event.clientX - gesture.startX;
    const verticalDistance = event.clientY - gesture.startY;
    if (!gesture.hasMoved && Math.hypot(horizontalDistance, verticalDistance) < TAP_MOVEMENT_ALLOWANCE) return;
    if (!gesture.hasMoved) recordCheckpoint();
    gesture.hasMoved = true;

    if (gesture.type === "move") {
      // Divide by the zoom so a finger moves the artwork the same distance on screen at any magnification.
      const horizontal = gesture.element.horizontalPosition + horizontalDistance / (zoneBounds.width * stageZoom);
      const vertical = gesture.element.verticalPosition + verticalDistance / (zoneBounds.height * stageZoom);
      const snappedHorizontal = snapTo(horizontal, 0, SNAP_THRESHOLD);
      const snappedVertical = snapTo(vertical, 0, SNAP_THRESHOLD);
      const nextGuides = { vertical: snappedHorizontal === 0, horizontal: snappedVertical === 0 };
      const previousGuides = latchedGuides.current;
      // Buzz on the edge where it latches, not on every frame of the drag.
      if ((nextGuides.vertical && !previousGuides.vertical) || (nextGuides.horizontal && !previousGuides.horizontal)) playHaptic("snap");
      latchedGuides.current = nextGuides;
      setActiveGuides(nextGuides);
      updateSelectedElement({
        horizontalPosition: limit(snappedHorizontal, -MOVEMENT_LIMIT, MOVEMENT_LIMIT),
        verticalPosition: limit(snappedVertical, -MOVEMENT_LIMIT, MOVEMENT_LIMIT),
      }, { isLiveGesture: true });
    } else if (gesture.type === "resize") {
      updateSelectedElement({
        scale: limit(gesture.element.scale + (horizontalDistance * 2) / (zoneBounds.width * stageZoom), SMALLEST_ARTWORK_SCALE, LARGEST_ARTWORK_SCALE),
      }, { isLiveGesture: true });
    } else if (gesture.type === "rotate") {
      updateSelectedElement({
        rotation: Math.round(snapRotation(limit(gesture.element.rotation - horizontalDistance, -180, 180))),
      }, { isLiveGesture: true });
    }
  };

  const endArtworkGesture = (element: ArtworkElement) => (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    artworkPointers.current.delete(event.pointerId);
    const gesture = artworkGesture.current;
    latchedGuides.current = { horizontal: false, vertical: false };
    setActiveGuides({ horizontal: false, vertical: false });
    if (artworkPointers.current.size > 0) return;
    artworkGesture.current = null;
    if (!gesture || gesture.hasMoved || (gesture.type !== "move" && gesture.type !== "pinch")) return;

    // A tap, not a drag: select it, and a second tap on text opens the keyboard.
    const now = Date.now();
    const isDoubleTap = now - lastTap.current.time < DOUBLE_TAP_WINDOW && lastTap.current.elementId === element.id;
    lastTap.current = { time: now, elementId: element.id };
    if (element.id !== selectedElement?.id) {
      playHaptic("light");
      selectElement(element.id);
      return;
    }
    if (element.kind === "text" && (isDoubleTap || !isTypingText)) startTyping();
  };

  // ------------------------------------------------------------------ stage

  const beginStageGesture = (event: PointerEvent<HTMLDivElement>) => {
    if (!canZoom) return;
    stagePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (stagePointers.current.size >= 2) setIsGesturing(true);
    if (stagePointers.current.size === 2) {
      const [first, second] = [...stagePointers.current.values()];
      stageGesture.current = {
        startDistance: distanceBetween(first, second),
        startZoom: stageZoom,
        startPan: stagePan,
        startMidpoint: midpointBetween(first, second),
        hasMoved: false,
      };
      capturePointer(event);
    } else if (stagePointers.current.size === 1 && isZoomed) {
      stageGesture.current = {
        startDistance: 0,
        startZoom: stageZoom,
        startPan: stagePan,
        startMidpoint: { x: event.clientX, y: event.clientY },
        hasMoved: false,
      };
      capturePointer(event);
    }
  };

  const continueStageGesture = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = stageGesture.current;
    if (!gesture || !stagePointers.current.has(event.pointerId)) return;
    stagePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (stagePointers.current.size >= 2 && gesture.startDistance) {
      const [first, second] = [...stagePointers.current.values()];
      const nextZoom = limit((gesture.startZoom * distanceBetween(first, second)) / gesture.startDistance, SMALLEST_STAGE_ZOOM, LARGEST_STAGE_ZOOM);
      const midpoint = midpointBetween(first, second);
      gesture.hasMoved = true;
      setStageZoom(nextZoom);
      setStagePan(limitPan({
        x: gesture.startPan.x + (midpoint.x - gesture.startMidpoint.x),
        y: gesture.startPan.y + (midpoint.y - gesture.startMidpoint.y),
      }, nextZoom));
      return;
    }

    if (gesture.startDistance === 0 && isZoomed) {
      gesture.hasMoved = true;
      setStagePan(limitPan({
        x: gesture.startPan.x + (event.clientX - gesture.startMidpoint.x),
        y: gesture.startPan.y + (event.clientY - gesture.startMidpoint.y),
      }, stageZoom));
    }
  };

  const endStageGesture = (event: PointerEvent<HTMLDivElement>) => {
    // Fingers that began on a piece of artwork are not the stage's to interpret: their pointerup
    // still bubbles through here, and two of them in a row would read as a double tap to zoom.
    const wasTrackedByStage = stagePointers.current.delete(event.pointerId);
    if (stagePointers.current.size === 0) setIsGesturing(false);
    if (!wasTrackedByStage) return;
    const gesture = stageGesture.current;
    if (stagePointers.current.size > 0) return;
    stageGesture.current = null;
    if (gesture?.hasMoved) return;

    // A tap on the frame, away from any artwork, drops the selection so they can see the
    // whole preview. Artwork stops its own pointerup, so a tap on a piece never lands here.
    // This holds mid-typing too: tapping away commits the text and puts the keyboard down.
    if (isInteractive && selectedElement) deselectElement();

    if (!canZoom) return;

    // Double tap on empty product: zoom in, or back out again.
    const now = Date.now();
    const isDoubleTap = now - lastTap.current.time < DOUBLE_TAP_WINDOW && lastTap.current.elementId === "stage";
    lastTap.current = { time: now, elementId: "stage" };
    if (isDoubleTap) {
      if (isZoomed) resetStageView();
      else changeStageZoom(2);
    }
  };

  // The stylesheet centres this with translate(-50%, -50%); keep that and layer the zoom on top.
  /** What a screen reader announces for a piece, and what the keyboard acts on. */
  const describeElement = (element: ArtworkElement) =>
    element.kind === "text"
      ? `Text, ${element.label || "empty"}, on the ${element.side}`
      : `Logo, ${element.label || "uploaded artwork"}, on the ${element.side}`;

  const handleArtworkKey = (element: ArtworkElement) => (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectElement(element.id);
      return;
    }
    if (!isInteractive || element.id !== selectedElement?.id) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      playHaptic("warning");
      deleteElement(element.id);
      return;
    }
    const step = event.shiftKey ? LARGE_NUDGE_STEP : NUDGE_STEP;
    const nudges: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    const nudge = nudges[event.key];
    if (!nudge) return;
    event.preventDefault();
    // Each press is its own step, so undo walks back through them one at a time.
    recordCheckpoint();
    updateSelectedElement({
      horizontalPosition: limit(element.horizontalPosition + nudge[0], -MOVEMENT_LIMIT, MOVEMENT_LIMIT),
      verticalPosition: limit(element.verticalPosition + nudge[1], -MOVEMENT_LIMIT, MOVEMENT_LIMIT),
    });
  };

  const stageObjectStyle: CSSProperties = {
    transform: `translate(-50%, -50%) translate(${stagePan.x}px, ${stagePan.y}px) scale(${stageZoom})`,
    transition: stageGesture.current ? "height 0.28s var(--pd-ease)" : "height 0.28s var(--pd-ease), transform 0.22s var(--pd-ease)",
  };

  return (
    <div
      className="pd-product-stage"
      data-interactive={isInteractive}
      data-zoomed={isZoomed}
      data-gesturing={isGesturing}
      onPointerDown={beginStageGesture}
      onPointerMove={continueStageGesture}
      onPointerUp={endStageGesture}
      onPointerCancel={endStageGesture}
    >
      <div className="pd-product-stage-object" style={stageObjectStyle}>
        <PdImage src={`pdp/tumbler-${selection.colorId}.webp`} alt="Ridgeline Insulated Tumbler" className="pd-product-stage-photo" />
        <div className="pd-print-zone" ref={printZoneRef} data-empty={elementsOnSide.length === 0}>
          <span className="pd-snap-guide pd-snap-guide-vertical" data-on={activeGuides.vertical} aria-hidden="true" />
          <span className="pd-snap-guide pd-snap-guide-horizontal" data-on={activeGuides.horizontal} aria-hidden="true" />
          {elementsOnSide.map((element) => {
            const isSelected = isInteractive && element.id === selectedElement?.id;
            if (element.wrapMode !== "none") {
              return (
                <button
                  key={element.id} type="button" className="pd-artwork-wrap" data-mode={element.wrapMode}
                  style={{ top: `${50 + element.verticalPosition * 100}%` }}
                  onClick={() => isInteractive && selectElement(element.id)}
                  tabIndex={isInteractive ? 0 : -1} aria-label={element.label}
                >
                  {Array.from({ length: element.wrapMode === "single" ? 1 : element.patternCount }, (_, copyIndex) => (
                    <span key={copyIndex}><ArtworkContent element={element} /></span>
                  ))}
                </button>
              );
            }
            return (
              <div
                key={element.id} className="pd-artwork-element" data-selected={isSelected} data-kind={element.kind}
                style={{
                  left: `${50 + element.horizontalPosition * 100}%`, top: `${50 + element.verticalPosition * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${element.rotation}deg)`,
                  width: element.kind === "logo" ? `${element.scale * 82}%` : undefined,
                  zoom: element.kind === "text" ? element.scale : undefined,
                }}
                onPointerDown={beginArtworkGesture("move", element)}
                onPointerMove={continueArtworkGesture}
                onPointerUp={endArtworkGesture(element)}
                onPointerCancel={endArtworkGesture(element)}
                onClick={isTapToEdit && !isInteractive ? () => selectElement(element.id) : undefined}
                onKeyDown={handleArtworkKey(element)}
                data-tappable={isTapToEdit && !isInteractive}
                {...(isInteractive || isTapToEdit
                  ? {
                      role: "button" as const,
                      tabIndex: 0,
                      "aria-label": isInteractive
                        ? `${describeElement(element)}. Arrow keys move it, Delete removes it.`
                        : `${describeElement(element)}. Opens the editor.`,
                    }
                  // The small band is a thumbnail, so its pieces are not controls.
                  : { "aria-hidden": true })}
              >
                <ArtworkContent element={element} />
                {isSelected && !isTypingText && (
                  <div className="pd-selection-handles" style={{ zoom: element.kind === "text" ? 1 / element.scale : undefined }}>
                    <button type="button" className="pd-selection-button pd-selection-more" aria-label="More" onPointerDown={(event) => event.stopPropagation()} onClick={() => openSheet("element-menu")}><Ellipsis size={16} className="rotate-90" /></button>
                    <button type="button" className="pd-selection-button pd-selection-delete" aria-label="Delete" onPointerDown={(event) => event.stopPropagation()} onClick={() => { playHaptic("warning"); deleteElement(element.id); }}><X size={14} /></button>
                    <span className="pd-selection-corner pd-selection-corner-left" onPointerDown={beginArtworkGesture("resize", element)} onPointerMove={continueArtworkGesture} onPointerUp={endArtworkGesture(element)} />
                    <span className="pd-selection-corner pd-selection-corner-right" onPointerDown={beginArtworkGesture("resize", element)} onPointerMove={continueArtworkGesture} onPointerUp={endArtworkGesture(element)} />
                    <span className="pd-selection-button pd-selection-rotate" role="img" aria-label="Rotate" onPointerDown={beginArtworkGesture("rotate", element)} onPointerMove={continueArtworkGesture} onPointerUp={endArtworkGesture(element)}><RotateCw size={14} /></span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* On the photo at the top these would sit over the product for no reason: pinch and
          double tap are already there. They appear once zoomed, so there is a way back out.
          The big preview keeps them, since zooming is part of placing artwork. */}
      {canZoom && (isInteractive || isZoomed) && (
        <div className="pd-stage-zoom" role="group" aria-label="Zoom the product">
          <button type="button" aria-label="Zoom in" disabled={stageZoom >= LARGEST_STAGE_ZOOM} onPointerDown={(event) => event.stopPropagation()} onClick={() => changeStageZoom(stageZoom + STAGE_ZOOM_STEP)}><Plus size={16} strokeWidth={1.75} /></button>
          <button type="button" aria-label="Zoom out" disabled={stageZoom <= SMALLEST_STAGE_ZOOM} onPointerDown={(event) => event.stopPropagation()} onClick={() => changeStageZoom(stageZoom - STAGE_ZOOM_STEP)}><Minus size={16} strokeWidth={1.75} /></button>
          <button type="button" aria-label="Fit the product to the frame" disabled={!isZoomed} onPointerDown={(event) => event.stopPropagation()} onClick={resetStageView}><Maximize size={15} strokeWidth={1.75} /></button>
        </div>
      )}
    </div>
  );
}
