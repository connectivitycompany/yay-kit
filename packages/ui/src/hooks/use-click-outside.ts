"use client";

import type { RefObject } from "react";
import { useEventListener } from "./use-event-listener";

/** Runs when someone presses outside an element. Give it several refs if a panel and its button belong together. */
export const useClickOutside = (refs: RefObject<HTMLElement | null> | RefObject<HTMLElement | null>[], run: (event: PointerEvent) => void, on = true) => {
  useEventListener("pointerdown", (event) => {
    if (!on) return;
    const path = event.composedPath(), all = Array.isArray(refs) ? refs : [refs];
    if (all.some((ref) => ref.current) && !all.some(({ current }) => current && path.includes(current))) run(event);
  }, undefined, { capture: true });
};
