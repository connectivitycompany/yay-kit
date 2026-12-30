"use client";

import { useState } from "react";

/** A Set that redraws when it changes. Good for ticked rows and picked tags. */
export const useSet = <T,>(initial: Iterable<T> = []) => {
  const [set, setSet] = useState<ReadonlySet<T>>(() => new Set(initial));
  const add = (item: T) => setSet((was) => new Set(was).add(item));
  const without = (was: ReadonlySet<T>, item: T) => new Set([...was].filter((x) => !Object.is(x, item)));
  return [
    set,
    {
      add,
      remove: (item: T) => setSet((was) => without(was, item)),
      toggle: (item: T) => setSet((was) => (was.has(item) ? without(was, item) : new Set(was).add(item))),
      clear: () => setSet(new Set()),
    },
  ] as const;
};
