"use client";

import { useRef } from "react";
import { useMouse } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { x, y, inside } = useMouse(ref);
  return <div ref={ref} className="grid h-32 w-full max-w-sm place-items-center rounded-card border-2 border-dashed border-line bg-surface font-mono tabular-nums">{inside ? `${x}, ${y}` : "Move over me"}</div>;
};

export default Example;
