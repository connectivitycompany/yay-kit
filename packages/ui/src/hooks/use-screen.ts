"use client";

import { useSyncExternalStore } from "react";

const listen = (changed: () => void) => {
  window.addEventListener("resize", changed);
  return () => window.removeEventListener("resize", changed);
};

/** The whole screen, not just the window, and how many real pixels make one CSS pixel. All zero on the server. */
export const useScreen = () => ({
  width: useSyncExternalStore(listen, () => window.screen.width, () => 0),
  height: useSyncExternalStore(listen, () => window.screen.height, () => 0),
  pixelRatio: useSyncExternalStore(listen, () => window.devicePixelRatio, () => 0),
});
