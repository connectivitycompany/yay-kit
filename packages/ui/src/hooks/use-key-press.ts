"use client";

import { useState } from "react";
import { useEventListener } from "./use-event-listener";

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** True while a key is held, like "Escape", "ArrowUp" or "a". Keys typed into a field don't count unless you set `inFields`. */
export const useKeyPress = (key: string, run?: (event: KeyboardEvent) => void, { inFields = false } = {}) => {
  const [held, setHeld] = useState(false);
  const same = (event: KeyboardEvent) => event.key?.toLowerCase() === key.toLowerCase();
  useEventListener("keydown", (event) => {
    if (!same(event) || (!inFields && isTyping(event.target))) return;
    setHeld(true);
    if (!event.repeat) run?.(event);
  });
  useEventListener("keyup", (event) => same(event) && setHeld(false));
  // switching windows swallows the key going up
  useEventListener("blur", () => setHeld(false));
  return held;
};
