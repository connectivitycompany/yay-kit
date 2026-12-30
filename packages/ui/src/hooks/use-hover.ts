"use client";

import { useState, type RefObject } from "react";
import { useEventListener } from "./use-event-listener";

/** True while a mouse or pen is over an element. Fingers don't count: a tap would leave it stuck. */
export const useHover = (ref: RefObject<HTMLElement | null>) => {
  const [over, setOver] = useState(false);
  useEventListener("pointerenter", ({ pointerType }) => setOver(pointerType !== "touch"), ref);
  useEventListener("pointerleave", () => setOver(false), ref);
  return over;
};
