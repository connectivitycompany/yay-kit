"use client";

import { useRef, useState } from "react";

/** Shows a change at once, while it's being saved, and takes it back if saving fails. */
export const useOptimisticList = <T,>(initial: T[] = []) => {
  const [saved, setSaved] = useState(initial);
  const [waiting, setWaiting] = useState<{ id: number; change: (list: T[]) => T[] }[]>([]);
  const count = useRef(0);
  const run = async (change: (list: T[]) => T[], save: () => Promise<unknown>) => {
    const id = (count.current += 1);
    setWaiting((was) => [...was, { id, change }]);
    try {
      await save();
      setSaved(change);
      return true;
    } catch {
      return false;
    } finally {
      setWaiting((was) => was.filter((one) => one.id !== id));
    }
  };
  return { items: waiting.reduce((list, { change }) => change(list), saved), saving: waiting.length > 0, run };
};
