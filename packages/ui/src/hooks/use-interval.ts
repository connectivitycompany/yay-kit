"use client";

import { useEffect } from "react";
import { useEventCallback } from "./use-event-callback";

/** Runs again and again. Pass null instead of a time to pause it. */
export const useInterval = (run: () => void, every: number | null) => {
  const tick = useEventCallback(run);
  useEffect(() => {
    if (every === null) return;
    const timer = setInterval(tick, every);
    return () => clearInterval(timer);
  }, [tick, every]);
};
