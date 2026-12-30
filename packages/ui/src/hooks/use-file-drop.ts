"use client";

import { useEffect, useState, type RefObject } from "react";
import { useEventCallback } from "./use-event-callback";

const fits = ({ name, type }: File, accept: string) =>
  accept.split(",").map((rule) => rule.trim().toLowerCase()).some((rule) => (rule.startsWith(".") ? name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule));

/** Lets people drop files on an element. True while files are held over it. `accept` works like it does on a file input. */
export const useFileDrop = (ref: RefObject<HTMLElement | null>, onFiles: (files: File[]) => void, { accept }: { accept?: string } = {}) => {
  const [over, setOver] = useState(false);
  const give = useEventCallback((all: File[]) => {
    const files = accept ? all.filter((file) => fits(file, accept)) : all;
    if (files.length) onFiles(files);
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // moving over a child leaves the parent, so count
    let depth = 0;
    const carriesFiles = (event: DragEvent) => event.dataTransfer?.types.includes("Files");
    const enter = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth += 1;
      setOver(true);
    };
    const hold = (event: DragEvent) => {
      if (carriesFiles(event)) event.preventDefault();
    };
    const leave = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setOver(false);
    };
    const drop = (event: DragEvent) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      depth = 0;
      setOver(false);
      give([...event.dataTransfer!.files]);
    };
    const events = { dragenter: enter, dragover: hold, dragleave: leave, drop };
    const each = Object.entries(events) as [keyof typeof events, (event: DragEvent) => void][];
    each.forEach(([type, run]) => el.addEventListener(type, run));
    return () => each.forEach(([type, run]) => el.removeEventListener(type, run));
  }, [ref, give]);
  return over;
};
