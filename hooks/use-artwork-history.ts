"use client";

import { useCallback, useState } from "react";
import type { ArtworkElement } from "@/lib/pdp/types";

interface ArtworkHistory {
  past: ArtworkElement[][];
  present: ArtworkElement[];
  future: ArtworkElement[][];
}

const emptyHistory: ArtworkHistory = { past: [], present: [], future: [] };

export function useArtworkHistory() {
  const [history, setHistory] = useState<ArtworkHistory>(emptyHistory);

  const commit = useCallback((update: (elements: ArtworkElement[]) => ArtworkElement[]) => {
    setHistory(({ past, present }) => ({ past: [...past, present].slice(-40), present: update(present), future: [] }));
  }, []);

  const replacePresent = useCallback((update: (elements: ArtworkElement[]) => ArtworkElement[]) => {
    setHistory((current) => ({ ...current, present: update(current.present) }));
  }, []);

  const recordCheckpoint = useCallback(() => {
    setHistory(({ past, present }) => ({ past: [...past, present].slice(-40), present, future: [] }));
  }, []);

  const undo = useCallback(() => {
    setHistory((current) => {
      const previous = current.past.at(-1);
      if (!previous) return current;
      return { past: current.past.slice(0, -1), present: previous, future: [current.present, ...current.future] };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((current) => {
      const [next, ...remaining] = current.future;
      if (!next) return current;
      return { past: [...current.past, current.present], present: next, future: remaining };
    });
  }, []);

  const reset = useCallback(() => setHistory(emptyHistory), []);

  return {
    artworkElements: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    commit, replacePresent, recordCheckpoint, undo, redo, reset,
  };
}
