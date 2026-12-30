"use client";

import { useState } from "react";

/** A Map that redraws when it changes. */
export const useMap = <K, V>(initial: Iterable<readonly [K, V]> = []) => {
  const [map, setMap] = useState<ReadonlyMap<K, V>>(() => new Map(initial));
  return [
    map,
    {
      set: (key: K, value: V) => setMap((was) => new Map(was).set(key, value)),
      remove: (key: K) => setMap((was) => new Map([...was].filter(([k]) => !Object.is(k, key)))),
      clear: () => setMap(new Map()),
    },
  ] as const;
};
