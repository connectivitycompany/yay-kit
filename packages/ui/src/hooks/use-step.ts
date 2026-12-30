"use client";

import { useState } from "react";

/** Where someone is in a form or a tour with several steps. The first step is 1. */
export const useStep = (count: number, initial = 1) => {
  const [asked, setAsked] = useState(initial);
  const within = (n: number) => Math.min(Math.max(1, count), Math.max(1, n));
  const step = within(asked);
  return {
    step,
    next: () => setAsked((was) => within(was + 1)),
    back: () => setAsked((was) => within(was - 1)),
    goTo: (to: number) => setAsked(within(to)),
    reset: () => setAsked(initial),
    isFirst: step === 1,
    isLast: step >= count,
    /** 0 on the first step, 1 on the last. */
    progress: count > 1 ? (step - 1) / (count - 1) : 1,
  };
};
