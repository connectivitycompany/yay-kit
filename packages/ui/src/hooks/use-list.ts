"use client";

import { useState } from "react";

/** A list with the changes lists need, so you never write to the old one by accident. */
export const useList = <T,>(initial: T[] = []) => {
  const [list, set] = useState(initial);
  return [
    list,
    {
      set,
      add: (...items: T[]) => set((was) => [...was, ...items]),
      insert: (index: number, item: T) => set((was) => was.toSpliced(index, 0, item)),
      update: (index: number, item: T) => set((was) => was.map((old, i) => (i === index ? item : old))),
      remove: (index: number) => set((was) => was.filter((_, i) => i !== index)),
      move: (from: number, to: number) => set((was) => (from in was ? was.toSpliced(from, 1).toSpliced(to, 0, was[from]!) : was)),
      clear: () => set([]),
      reset: () => set(initial),
    },
  ] as const;
};
