"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useEventCallback } from "./use-event-callback";

type Place = "localStorage" | "sessionStorage";
const CHANGED = "yay-stored";
/** Used when the browser blocks storage, as some private windows do. */
const memory = new Map<string, string>();

const read = (place: Place, key: string) => {
  try {
    return window[place].getItem(key);
  } catch {
    return memory.get(`${place}:${key}`) ?? null;
  }
};

const write = (place: Place, key: string, text: string | null) => {
  try {
    if (text === null) window[place].removeItem(key);
    else window[place].setItem(key, text);
  } catch {
    if (text === null) memory.delete(`${place}:${key}`);
    else memory.set(`${place}:${key}`, text);
  }
  window.dispatchEvent(new CustomEvent(CHANGED));
};

const listen = (changed: () => void) => {
  window.addEventListener("storage", changed);
  window.addEventListener(CHANGED, changed);
  return () => {
    window.removeEventListener("storage", changed);
    window.removeEventListener(CHANGED, changed);
  };
};

const parse = <T,>(text: string | null, fallback: T): T => {
  if (text === null) return fallback;
  try {
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
};

/** State kept in the browser's storage as JSON. The server, and the first render, always see `initial`. */
export const useStored = <T,>(place: Place, key: string, initial: T) => {
  const text = useSyncExternalStore(listen, () => read(place, key), () => null);
  // `initial` is often written inline, so only a change of the stored text counts
  const value = useMemo(() => parse(text, initial), [text]);
  const set = useEventCallback((next: T | ((was: T) => T)) => {
    const now = typeof next === "function" ? (next as (was: T) => T)(parse(read(place, key), initial)) : next;
    write(place, key, JSON.stringify(now) ?? null);
  });
  const remove = useCallback(() => write(place, key, null), [place, key]);
  return [value, set, remove] as const;
};
