"use client";

import type { RefObject } from "react";
import { useEventCallback } from "./use-event-callback";
import { useEventListener } from "./use-event-listener";

/** Gives you the text and files of a paste, anywhere on the page or only inside `ref`. */
export const usePaste = (run: (pasted: { text: string; files: File[] }, event: ClipboardEvent) => void, ref?: RefObject<HTMLElement | null>) => {
  const target = useEventCallback((): EventTarget | null => ref?.current ?? (ref ? null : document));
  useEventListener("paste", (event) => {
    const { clipboardData } = event as ClipboardEvent;
    if (clipboardData) run({ text: clipboardData.getData("text/plain"), files: [...clipboardData.files] }, event as ClipboardEvent);
  }, target);
};
