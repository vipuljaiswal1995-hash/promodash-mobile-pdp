"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { ScrollDirection, ScrollZone } from "@/lib/pdp/resolve-pdp-chrome";

export const COMPACT_BAND_HEIGHT = 177;
export const COMMERCE_BAR_HEIGHT = 64;
const BAND_GAP = 7;
const ZONE_HYSTERESIS = 12;
const HIDE_AFTER_SCROLLING_DOWN = 24;
const SHOW_AFTER_SCROLLING_UP = 12;
const PROGRAMMATIC_SCROLL_DURATION = 340;

interface PdpScrollOptions {
  containerRef: RefObject<HTMLDivElement | null>;
  bandHeight: number;
  isEditing: boolean;
  onLeaveEditingArea: () => void;
}

export function usePdpScroll({ containerRef, bandHeight, isEditing, onLeaveEditingArea }: PdpScrollOptions) {
  const [scrollZone, setScrollZone] = useState<ScrollZone>("gallery");
  const [scrollDirection, setScrollDirection] = useState<ScrollDirection>("down");
  const [isInlineAddToCartVisible, setIsInlineAddToCartVisible] = useState(false);
  const [hasScrolledPastPrintMethod, setHasScrolledPastPrintMethod] = useState(false);
  const isProgrammaticScroll = useRef(false);
  const zoneRef = useRef<ScrollZone>("gallery");
  const directionRef = useRef<ScrollDirection>("down");
  const turningPoint = useRef(0);
  const animationFrame = useRef(0);
  const latest = useRef({ bandHeight, isEditing, onLeaveEditingArea });
  latest.current = { bandHeight, isEditing, onLeaveEditingArea };

  const findMarkerTop = useCallback((markerName: string) => {
    const container = containerRef.current;
    const marker = container?.querySelector(`[data-pdp-marker="${markerName}"]`);
    if (!container || !marker) return null;
    return marker.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
  }, [containerRef]);

  const changeZone = useCallback((nextZone: ScrollZone) => {
    zoneRef.current = nextZone;
    setScrollZone(nextZone);
  }, []);

  const measure = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const maximumScroll = container.scrollHeight - container.clientHeight;
    const scrollTop = Math.min(Math.max(container.scrollTop, 0), maximumScroll);

    const isMovingDown = directionRef.current === "down";
    turningPoint.current = isMovingDown ? Math.max(turningPoint.current, scrollTop) : Math.min(turningPoint.current, scrollTop);
    const distanceFromTurn = scrollTop - turningPoint.current;
    if (isMovingDown ? distanceFromTurn < -SHOW_AFTER_SCROLLING_UP : distanceFromTurn > HIDE_AFTER_SCROLLING_DOWN) {
      directionRef.current = isMovingDown ? "up" : "down";
      turningPoint.current = scrollTop;
      setScrollDirection(directionRef.current);
    }

    const inlineButton = container.querySelector('[data-pdp-marker="inline-add-to-cart"]');
    const containerBounds = container.getBoundingClientRect();
    const buttonBounds = inlineButton?.getBoundingClientRect();
    setIsInlineAddToCartVisible(
      Boolean(
        buttonBounds &&
          buttonBounds.top < containerBounds.bottom - COMMERCE_BAR_HEIGHT &&
          buttonBounds.bottom > containerBounds.top + COMPACT_BAND_HEIGHT,
      ),
    );

    // Someone who only scrolls never opens a step, so reaching past the print method
    // has to count on its own: otherwise the bar stays hidden for the rest of the page.
    const printMethodStep = container.querySelector('[data-pdp-marker="step-3"]');
    const printMethodBottom = printMethodStep?.getBoundingClientRect().bottom;
    const bandHeightNow = latest.current.bandHeight || COMPACT_BAND_HEIGHT;
    setHasScrolledPastPrintMethod(
      printMethodBottom !== undefined && printMethodBottom - containerBounds.top < bandHeightNow + 40,
    );

    if (isProgrammaticScroll.current) return;

    const stepsTop = findMarkerTop("steps");
    const contentTop = findMarkerTop("content-start");
    if (stepsTop === null || contentTop === null) return;

    const activeBandHeight = latest.current.bandHeight || COMPACT_BAND_HEIGHT;
    const isEnlarged = activeBandHeight > COMPACT_BAND_HEIGHT;
    const stepsStart = stepsTop - activeBandHeight - BAND_GAP - (isEnlarged ? 48 : 0) - (zoneRef.current === "gallery" ? 0 : ZONE_HYSTERESIS);
    const contentStart = contentTop - COMPACT_BAND_HEIGHT - (zoneRef.current === "content" ? ZONE_HYSTERESIS : 0);
    const nextZone: ScrollZone = scrollTop < stepsStart ? "gallery" : scrollTop < contentStart ? "steps" : "content";
    if (nextZone !== zoneRef.current) changeZone(nextZone);

    if (latest.current.isEditing) {
      const artworkStepBottom = container.querySelector('[data-pdp-marker="step-2"]')?.getBoundingClientRect().bottom ?? 0;
      const hasLeftArtworkStep = artworkStepBottom - containerBounds.top < activeBandHeight + 40;
      if (nextZone !== "steps" || hasLeftArtworkStep) latest.current.onLeaveEditingArea();
    }
  }, [changeZone, containerRef, findMarkerTop]);

  const cancelProgrammaticScroll = useCallback(() => {
    cancelAnimationFrame(animationFrame.current);
    if (!isProgrammaticScroll.current) return;
    isProgrammaticScroll.current = false;
    measure();
  }, [measure]);

  const scrollToPosition = useCallback((findTarget: () => number, zoneDuringScroll: ScrollZone) => {
    const container = containerRef.current;
    if (!container) return;
    cancelAnimationFrame(animationFrame.current);
    isProgrammaticScroll.current = true;
    changeZone(zoneDuringScroll);
    const startPosition = container.scrollTop;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 1 : PROGRAMMATIC_SCROLL_DURATION;
    const startTime = performance.now();
    const advance = (currentTime: number) => {
      const progress = Math.min(Math.max((currentTime - startTime) / duration, 0), 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      container.scrollTop = startPosition + (findTarget() - startPosition) * easedProgress;
      if (progress < 1) animationFrame.current = requestAnimationFrame(advance);
      else animationFrame.current = requestAnimationFrame(() => {
        isProgrammaticScroll.current = false;
        measure();
      });
    };
    animationFrame.current = requestAnimationFrame(advance);
  }, [changeZone, containerRef, measure]);

  const scrollToMarker = useCallback((markerName: string, distanceFromTop: number, zoneDuringScroll: ScrollZone) => {
    scrollToPosition(() => Math.max((findMarkerTop(markerName) ?? 0) - distanceFromTop, 0), zoneDuringScroll);
  }, [findMarkerTop, scrollToPosition]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let pendingFrame = 0;
    const scheduleMeasure = () => {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = requestAnimationFrame(measure);
    };
    const resizeObserver = new ResizeObserver(scheduleMeasure);
    resizeObserver.observe(container);
    if (container.firstElementChild) resizeObserver.observe(container.firstElementChild);
    container.addEventListener("scroll", scheduleMeasure, { passive: true });
    container.addEventListener("wheel", cancelProgrammaticScroll, { passive: true });
    container.addEventListener("touchstart", cancelProgrammaticScroll, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(pendingFrame);
      cancelAnimationFrame(animationFrame.current);
      resizeObserver.disconnect();
      container.removeEventListener("scroll", scheduleMeasure);
      container.removeEventListener("wheel", cancelProgrammaticScroll);
      container.removeEventListener("touchstart", cancelProgrammaticScroll);
    };
  }, [cancelProgrammaticScroll, containerRef, measure]);

  return { scrollZone, scrollDirection, isInlineAddToCartVisible, hasScrolledPastPrintMethod, scrollToMarker, scrollToPosition };
}
