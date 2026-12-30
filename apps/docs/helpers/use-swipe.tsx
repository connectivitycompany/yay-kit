"use client";

import { useRef } from "react";
import { Button, useStep, useSwipe } from "@yaykit/ui";

const Example = () => {
  const pages = ["Monday", "Tuesday", "Wednesday"];
  const ref = useRef<HTMLDivElement>(null);
  const { step, next, back, isFirst, isLast } = useStep(pages.length);
  useSwipe(ref, (direction) => (direction === "left" ? next() : back()));
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <div ref={ref} className="grid h-32 w-full max-w-sm place-items-center rounded-card border-2 border-dashed border-line bg-surface cursor-grab select-none font-display text-2xl font-bold">{pages[step - 1]}</div>
      <div className="flex gap-2">
        <Button size="sm" variant="paper" disabled={isFirst} onClick={back}>Back</Button>
        <Button size="sm" variant="paper" disabled={isLast} onClick={next}>Next</Button>
      </div>
    </div>
  );
};

export default Example;
