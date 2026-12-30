"use client";

import { useEffect } from "react";
import { useEventCallback } from "./use-event-callback";

/** Runs again and again after a different wait each time, so things don't move like a machine. Pass null to pause it. */
export const useRandomInterval = (run: () => void, between: [min: number, max: number] | null) => {
  const tick = useEventCallback(run);
  const [min, max] = between ?? [null, null];
  useEffect(() => {
    if (min === null || max === null) return;
    let timer: ReturnType<typeof setTimeout>;
    const plan = () => {
      timer = setTimeout(() => {
        tick();
        plan();
      }, min + Math.random() * (max - min));
    };
    plan();
    return () => clearTimeout(timer);
  }, [tick, min, max]);
};
