"use client";

import { useEffect } from "react";
import { useEventCallback } from "./use-event-callback";

/** Runs when the component goes away, with its newest values. */
export const useUnmount = (run: () => void) => {
  const latest = useEventCallback(run);
  useEffect(() => () => latest(), [latest]);
};
