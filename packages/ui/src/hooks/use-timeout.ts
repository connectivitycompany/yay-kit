"use client";

import { useCallback, useEffect, useRef } from "react";
import { useEventCallback } from "./use-event-callback";

/** Runs once, after a while. Pass null to not run it. `restart` starts the wait again. */
export const useTimeout = (run: () => void, delay: number | null) => {
  const fire = useEventCallback(run);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const clear = useCallback(() => clearTimeout(timer.current), []);
  const restart = useCallback(() => {
    clear();
    if (delay !== null) timer.current = setTimeout(fire, delay);
  }, [clear, fire, delay]);
  useEffect(() => {
    restart();
    return clear;
  }, [restart, clear]);
  return { clear, restart };
};
