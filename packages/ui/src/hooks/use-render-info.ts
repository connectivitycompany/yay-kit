"use client";

import { useEffect, useRef } from "react";

/** Writes to the console each time a component draws: how often it has, and how long ago the last time was. */
export const useRenderInfo = (name: string, on = true) => {
  const seen = useRef({ count: 0, at: 0 });
  useEffect(() => {
    const now = Date.now(), { count, at } = seen.current;
    seen.current = { count: count + 1, at: now };
    if (on) console.log(`${name}: render ${count + 1}${at ? `, ${((now - at) / 1000).toFixed(1)}s after the last` : ""}`);
  });
};
