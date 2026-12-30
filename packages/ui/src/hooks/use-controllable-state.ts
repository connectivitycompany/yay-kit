"use client";

import { useRef, useState } from "react";
import { useEventCallback } from "./use-event-callback";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

interface ControllableState<T> {
  /** Set it, and the parent is in charge. */
  value?: T;
  /** Where it starts when the parent isn't. */
  defaultValue: T;
  onChange?: (value: T) => void;
}

/** State for your own primitives that the parent may control, or leave alone. */
export const useControllableState = <T,>({ value, defaultValue, onChange }: ControllableState<T>) => {
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const now = controlled ? value : own;
  const latest = useRef(now);
  useIsomorphicLayoutEffect(() => void (latest.current = now));
  const set = useEventCallback((next: T | ((was: T) => T)) => {
    const to = typeof next === "function" ? (next as (was: T) => T)(latest.current) : next;
    if (Object.is(to, latest.current)) return;
    if (!controlled) {
      latest.current = to;
      setOwn(() => to);
    }
    onChange?.(to);
  });
  return [now, set] as const;
};
