"use client";

import { useEventListener } from "./use-event-listener";

/** Runs when the mouse leaves the page, often on its way to close the tab. Phones have no such moment. */
export const usePageLeave = (run: () => void) =>
  useEventListener("mouseout", ({ relatedTarget }) => {
    if (!relatedTarget) run();
  }, () => document);
