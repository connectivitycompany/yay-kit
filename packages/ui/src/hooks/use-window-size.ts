"use client";

import { useSyncExternalStore } from "react";

const listen = (changed: () => void) => {
  window.addEventListener("resize", changed);
  return () => window.removeEventListener("resize", changed);
};

/** The size of the browser window. On the server, and for the very first render, it's `initial`. */
export const useWindowSize = (initial = { width: 0, height: 0 }) => ({
  width: useSyncExternalStore(listen, () => window.innerWidth, () => initial.width),
  height: useSyncExternalStore(listen, () => window.innerHeight, () => initial.height),
});
