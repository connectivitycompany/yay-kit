"use client";

import { useEffect, useState } from "react";
import { useEventCallback } from "./use-event-callback";

/** Counts seconds down to zero. It follows the clock, so it's still right after the tab was asleep. */
export const useCountdown = (seconds: number, { onDone, autoStart = false }: { onDone?: () => void; autoStart?: boolean } = {}) => {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(autoStart);
  const done = useEventCallback(() => onDone?.());
  const now = useEventCallback(() => left);
  useEffect(() => {
    if (!running) return;
    const end = Date.now() + now() * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(next);
      if (next) return;
      clearInterval(timer);
      setRunning(false);
      done();
    }, 200);
    return () => clearInterval(timer);
  }, [running, now, done]);
  return {
    left,
    running,
    start: () => setRunning(left > 0),
    pause: () => setRunning(false),
    reset: () => {
      setRunning(false);
      setLeft(seconds);
    },
  };
};
