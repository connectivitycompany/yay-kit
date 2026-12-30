"use client";

import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { useEventCallback } from "./use-event-callback";

/** Spread the result on a button. The click that ends a long press is left out, so a short press can do something else. */
export const useLongPress = (run: () => void, { delay = 500, moveLimit = 10 } = {}) => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const done = useRef(false);
  const fire = useEventCallback(run);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  return {
    onPointerDown: ({ button, clientX, clientY }: PointerEvent) => {
      stop();
      done.current = false;
      if (button) return;
      start.current = { x: clientX, y: clientY };
      timer.current = setTimeout(() => {
        done.current = true;
        fire();
      }, delay);
    },
    onPointerMove: ({ clientX, clientY }: PointerEvent) => {
      if (Math.hypot(clientX - start.current.x, clientY - start.current.y) > moveLimit) stop();
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClickCapture: (event: MouseEvent) => {
      if (!done.current) return;
      done.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
    onContextMenu: (event: MouseEvent) => {
      if (done.current) event.preventDefault();
    },
  };
};
