"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGED = "yay-url";

const listen = (changed: () => void) => {
  window.addEventListener("popstate", changed);
  window.addEventListener(CHANGED, changed);
  return () => {
    window.removeEventListener("popstate", changed);
    window.removeEventListener(CHANGED, changed);
  };
};

/** Text kept in the address bar (`?tab=prices`), so a link opens the same view. The fallback isn't written there. */
export const useUrlState = (key: string, fallback = "", { history = "replace" }: { history?: "replace" | "push" } = {}) => {
  const value = useSyncExternalStore(listen, () => new URLSearchParams(window.location.search).get(key) ?? fallback, () => fallback);
  const set = useCallback((next: string) => {
    const url = new URL(window.location.href);
    if (next === fallback) url.searchParams.delete(key);
    else url.searchParams.set(key, next);
    window.history[history === "push" ? "pushState" : "replaceState"](window.history.state, "", url);
    window.dispatchEvent(new Event(CHANGED));
  }, [key, fallback, history]);
  return [value, set] as const;
};
