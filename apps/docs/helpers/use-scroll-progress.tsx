"use client";

import { useRef } from "react";
import { Progress, useScrollProgress } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(ref);
  return (
    <div ref={ref} className="flex w-full max-w-sm flex-col gap-3 py-10">
      <Progress aria-label="On its way through the screen" value={progress * 100} />
      <p className="m-0 text-center font-mono tabular-nums">{Math.round(progress * 100)}%</p>
    </div>
  );
};

export default Example;
