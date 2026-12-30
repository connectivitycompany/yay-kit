"use client";

import { useEffect, useMemo, useRef } from "react";
import { useEventCallback } from "./use-event-callback";

/** A function that waits until you stop calling it. `flush` runs it right now, `cancel` drops it. */
export const useDebouncedCallback = <A extends unknown[]>(run: (...args: A) => void, delay = 300) => {
  const latest = useEventCallback(run);
  const waiting = useRef<{ timer: ReturnType<typeof setTimeout>; args: A }>(null);
  const debounced = useMemo(() => {
    const cancel = () => {
      if (waiting.current) clearTimeout(waiting.current.timer);
      waiting.current = null;
    };
    const flush = () => {
      const args = waiting.current?.args;
      cancel();
      if (args) latest(...args);
    };
    const call = (...args: A) => {
      cancel();
      waiting.current = { timer: setTimeout(flush, delay), args };
    };
    return Object.assign(call, { cancel, flush });
  }, [latest, delay]);
  useEffect(() => debounced.cancel, [debounced]);
  return debounced;
};
