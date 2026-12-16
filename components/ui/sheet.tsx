"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

const DISMISS_DISTANCE = 80;

interface SheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  scrimTop?: number;
  bottomInset?: number;
  layer?: "above-dock" | "below-dock";
}

export function Sheet({ title, onClose, children, scrimTop = 0, bottomInset = 0, layer = "above-dock" }: SheetProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dragStart = useRef<number | null>(null);
  const [dragDistance, setDragDistance] = useState(0);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    headingRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  // Focus moves once per opened sheet, not on every render of the parent.
  }, []);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    dragStart.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null) setDragDistance(Math.max(0, event.clientY - dragStart.current));
  };
  const endDrag = () => {
    if (dragDistance > DISMISS_DISTANCE) onClose();
    dragStart.current = null;
    setDragDistance(0);
  };

  return (
    <div className="pd-sheet-layer" data-layer={layer} style={{ top: scrimTop, bottom: bottomInset }}>
      <button type="button" className="pd-sheet-scrim" aria-label="Close" tabIndex={-1} onClick={onClose} />
      <section
        className="pd-sheet" role="dialog" aria-modal="true" aria-label={title} data-dragging={dragDistance > 0}
        style={{ transform: dragDistance ? `translateY(${dragDistance}px)` : undefined }}
      >
        <div className="pd-sheet-grabber" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}><span /></div>
        <header className="pd-sheet-header">
          <h2 ref={headingRef} tabIndex={-1} className="pd-h6">{title}</h2>
          <button type="button" className="pd-icon-button" aria-label="Close" onClick={onClose}><X size={22} strokeWidth={1.5} /></button>
        </header>
        {children}
      </section>
    </div>
  );
}
