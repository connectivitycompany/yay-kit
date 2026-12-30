"use client";

import { useEventListener } from "./use-event-listener";

/** Runs on every click on the page. */
export const useClickAnywhere = (run: (event: MouseEvent) => void) => useEventListener("click", run);
