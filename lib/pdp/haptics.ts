/**
 * A short pulse of feedback when something latches: the artwork snapping to the middle,
 * a piece being picked up, a piece being thrown away.
 *
 * For developers lifting this: `navigator.vibrate` is Android only. iOS Safari has no web
 * API for the Taptic Engine, so on iPhone this does nothing and the interaction has to read
 * correctly without it — that is why every snap also shows a guide line. In a native wrapper,
 * swap this one function for the platform's own haptics and the call sites stay as they are.
 */

export type HapticWeight = "light" | "snap" | "warning";

const PATTERNS: Record<HapticWeight, number | number[]> = {
  light: 6,
  snap: 12,
  warning: [10, 40, 10],
};

export function playHaptic(weight: HapticWeight = "light") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(PATTERNS[weight]);
  } catch {
    // Some browsers refuse outside a user gesture. Feedback is a bonus, never a requirement.
  }
}
