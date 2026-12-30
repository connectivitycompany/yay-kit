"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Whether a CSS media query matches. `initial` is the answer on the server. */
export const useMediaQuery = (query: string, initial = false) => {
  const listen = useCallback((changed: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", changed);
    return () => media.removeEventListener("change", changed);
  }, [query]);
  return useSyncExternalStore(listen, () => window.matchMedia(query).matches, () => initial);
};
