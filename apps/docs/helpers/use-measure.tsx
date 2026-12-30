"use client";

import { useRef } from "react";
import { useMeasure } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const { width, height } = useMeasure(ref);
  return (
    <div className="flex flex-col items-center gap-3">
      <textarea ref={ref} aria-label="Notes" defaultValue="Drag my corner" className="h-24 w-56 min-w-32 max-w-full resize rounded-sticker border-2 border-line bg-surface p-3" />
      <p className="m-0 font-mono tabular-nums">{width} × {height}</p>
    </div>
  );
};

export default Example;
