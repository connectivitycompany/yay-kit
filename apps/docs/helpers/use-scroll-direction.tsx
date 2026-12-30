"use client";

import { useRef } from "react";
import { cn, useScrollDirection } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const direction = useScrollDirection({ ref });
  return (
    <div ref={ref} tabIndex={0} role="region" aria-label="Scroll me" className="relative h-52 w-full max-w-sm overflow-y-auto rounded-card border-2 border-line bg-surface">
      <p className={cn("sticky top-0 m-0 bg-primary px-4 py-2 font-bold text-on-primary transition-transform duration-300 motion-reduce:transition-none", direction === "down" && "-translate-y-full")}>Hides on the way down</p>
      <div className="flex flex-col gap-3 p-4">
        {Array.from({ length: 14 }, (_, i) => <p key={i} className="m-0 text-fg-muted">Line {i + 1}</p>)}
      </div>
    </div>
  );
};

export default Example;
