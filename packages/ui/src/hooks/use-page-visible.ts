"use client";

import { useSyncExternalStore } from "react";

const listen = (changed: () => void) => {
  document.addEventListener("visibilitychange", changed);
  return () => document.removeEventListener("visibilitychange", changed);
};

/** False while the tab is in the background, so videos, games and polling can rest. */
export const usePageVisible = () => useSyncExternalStore(listen, () => document.visibilityState !== "hidden", () => true);
