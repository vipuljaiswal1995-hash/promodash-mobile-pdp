"use client";

import { useEffect, useState } from "react";

export const SIMULATED_KEYBOARD_HEIGHT = 216;

export function useKeyboardInset(isKeyboardOpen: boolean) {
  const [hasTouchKeyboard, setHasTouchKeyboard] = useState(false);
  const [viewportInset, setViewportInset] = useState(0);

  useEffect(() => {
    setHasTouchKeyboard(window.matchMedia("(pointer: coarse)").matches);
    const visualViewport = window.visualViewport;
    if (!visualViewport) return;
    const updateInset = () =>
      setViewportInset(Math.max(0, window.innerHeight - visualViewport.height - visualViewport.offsetTop));
    visualViewport.addEventListener("resize", updateInset);
    visualViewport.addEventListener("scroll", updateInset);
    return () => {
      visualViewport.removeEventListener("resize", updateInset);
      visualViewport.removeEventListener("scroll", updateInset);
    };
  }, []);

  const isSimulated = isKeyboardOpen && !hasTouchKeyboard;
  return { isSimulated, keyboardInset: !isKeyboardOpen ? 0 : isSimulated ? SIMULATED_KEYBOARD_HEIGHT : viewportInset };
}
