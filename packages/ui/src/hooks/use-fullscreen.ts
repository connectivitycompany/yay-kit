"use client";

import { useCallback, useSyncExternalStore, type RefObject } from "react";

const listen = (changed: () => void) => {
  document.addEventListener("fullscreenchange", changed);
  return () => document.removeEventListener("fullscreenchange", changed);
};

/** Fills the screen with one element. iPhones only allow it for videos, so check `supported` before showing a button. */
export const useFullscreen = (ref: RefObject<HTMLElement | null>) => {
  const full = useSyncExternalStore(listen, () => Boolean(ref.current) && document.fullscreenElement === ref.current, () => false);
  const supported = useSyncExternalStore(listen, () => Boolean(document.fullscreenEnabled), () => false);
  const enter = useCallback(async () => ref.current?.requestFullscreen?.().catch(() => {}), [ref]);
  const exit = useCallback(async () => (document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : undefined), []);
  return { full, supported, enter, exit, toggle: full ? exit : enter };
};
