"use client";

import { useState } from "react";

/** State that remembers. `limit` is how many steps back it keeps. */
export const useUndo = <T,>(initial: T, limit = 100) => {
  const [{ past, value, future }, setAll] = useState<{ past: T[]; value: T; future: T[] }>({ past: [], value: initial, future: [] });
  return {
    value,
    set: (next: T | ((was: T) => T)) =>
      setAll((was) => {
        const now = typeof next === "function" ? (next as (was: T) => T)(was.value) : next;
        return Object.is(now, was.value) ? was : { past: [...was.past, was.value].slice(-limit), value: now, future: [] };
      }),
    undo: () => setAll((was) => (was.past.length ? { past: was.past.slice(0, -1), value: was.past.at(-1)!, future: [was.value, ...was.future] } : was)),
    redo: () => setAll((was) => (was.future.length ? { past: [...was.past, was.value], value: was.future[0]!, future: was.future.slice(1) } : was)),
    reset: () => setAll({ past: [], value: initial, future: [] }),
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
};
