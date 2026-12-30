"use client";

import { useEffect, type RefObject } from "react";
import { useEventCallback } from "./use-event-callback";

export type SwipeDirection = "left" | "right" | "up" | "down";

/** Runs after a swipe. The page can still scroll the other way. Always offer buttons that do the same. */
export const useSwipe = (ref: RefObject<HTMLElement | null>, run: (direction: SwipeDirection) => void, { axis = "x", distance = 40 }: { axis?: "x" | "y" | "both"; distance?: number } = {}) => {
  const fire = useEventCallback(run);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const before = el.style.touchAction;
    el.style.touchAction = { x: "pan-y", y: "pan-x", both: "none" }[axis];
    let from: { id: number; x: number; y: number } | null = null;
    const down = ({ isPrimary, pointerId: id, clientX: x, clientY: y }: PointerEvent) => {
      if (isPrimary) from = { id, x, y };
    };
    const up = ({ pointerId, clientX, clientY }: PointerEvent) => {
      if (from?.id !== pointerId) return;
      const dx = clientX - from.x, dy = clientY - from.y, sideways = Math.abs(dx) > Math.abs(dy);
      from = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < distance || axis === (sideways ? "y" : "x")) return;
      fire(sideways ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down");
    };
    const cancel = () => {
      from = null;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      el.style.touchAction = before;
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [ref, fire, axis, distance]);
};
