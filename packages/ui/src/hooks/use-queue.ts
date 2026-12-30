"use client";

import { useState } from "react";

/** First in, first out: messages to show, files to send, people waiting. */
export const useQueue = <T,>(initial: T[] = []) => {
  const [items, setItems] = useState(initial);
  return {
    items,
    first: items[0],
    size: items.length,
    add: (...more: T[]) => setItems((was) => [...was, ...more]),
    /** Takes the first one out. */
    next: () => setItems((was) => was.slice(1)),
    clear: () => setItems([]),
  };
};
