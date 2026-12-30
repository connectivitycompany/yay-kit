"use client";

import { useEffect, type RefObject } from "react";
import { useEventCallback } from "./use-event-callback";

/** An element's ref, or a function that returns the target, such as `() => document`. Leave it out for the window. */
export type ListenTarget<T extends EventTarget = EventTarget> = RefObject<T | null> | (() => T | null);

interface UseEventListener {
  <K extends keyof WindowEventMap>(type: K, run: (event: WindowEventMap[K]) => void, target?: undefined, options?: AddEventListenerOptions): void;
  <K extends keyof HTMLElementEventMap>(type: K, run: (event: HTMLElementEventMap[K]) => void, target: ListenTarget<HTMLElement>, options?: AddEventListenerOptions): void;
  <K extends keyof DocumentEventMap>(type: K, run: (event: DocumentEventMap[K]) => void, target: ListenTarget<Document>, options?: AddEventListenerOptions): void;
  (type: string, run: (event: Event) => void, target?: ListenTarget, options?: AddEventListenerOptions): void;
}

/** Listens for an event and stops by itself. The handler can change without listening again. */
export const useEventListener: UseEventListener = (type: string, run: (event: never) => void, target?: ListenTarget, { capture, passive, once }: AddEventListenerOptions = {}) => {
  const handle = useEventCallback(run as (event: Event) => void);
  const find = useEventCallback(() => (!target ? window : typeof target === "function" ? target() : target.current));
  useEffect(() => {
    const el = find();
    if (!el) return;
    const options = { capture, passive, once };
    el.addEventListener(type, handle, options);
    return () => el.removeEventListener(type, handle, options);
  }, [type, find, handle, capture, passive, once]);
};
