"use client";

import { useSyncExternalStore } from "react";

interface Connection extends EventTarget {
  effectiveType?: string;
  saveData?: boolean;
}

const connection = () => (navigator as Navigator & { connection?: Connection }).connection;

const listen = (changed: () => void) => {
  const line = connection();
  window.addEventListener("online", changed);
  window.addEventListener("offline", changed);
  line?.addEventListener?.("change", changed);
  return () => {
    window.removeEventListener("online", changed);
    window.removeEventListener("offline", changed);
    line?.removeEventListener?.("change", changed);
  };
};

/** Whether there's a connection. `speed` ("4g", "3g"…) and `saveData` are only known in Chrome and Edge. */
export const useNetworkState = () => ({
  online: useSyncExternalStore(listen, () => navigator.onLine, () => true),
  speed: useSyncExternalStore(listen, () => connection()?.effectiveType, () => undefined),
  saveData: useSyncExternalStore(listen, () => connection()?.saveData ?? false, () => false),
});
