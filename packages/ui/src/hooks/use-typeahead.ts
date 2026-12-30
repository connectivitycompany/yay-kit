"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Jump through a list by typing the start of a name. Give the result to the list's `onKeyDown`. */
export const useTypeahead = (labels: string[], onMatch: (index: number) => void, { current = -1, pause = 600 } = {}) => {
  const typed = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (event: KeyboardEvent) => {
    const { key, ctrlKey, metaKey, altKey } = event;
    if ([...key].length !== 1 || ctrlKey || metaKey || altKey || (key === " " && !typed.current)) return;
    if (key === " ") event.preventDefault();
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      typed.current = "";
    }, pause);
    typed.current += plain(key);
    // the same letter again and again walks through everything that starts with it
    const letters = [...typed.current], again = letters.every((letter) => letter === letters[0]);
    const text = again ? letters[0]! : typed.current;
    const from = again ? current + 1 : Math.max(0, current);
    const match = labels.map((_, i) => (from + i) % labels.length).find((i) => plain(labels[i]!).startsWith(text));
    if (match !== undefined) onMatch(match);
  };
};
