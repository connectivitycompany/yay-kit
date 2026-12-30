"use client";

import { useRef } from "react";
import { useHover } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const over = useHover(ref);
  return <div ref={ref} className="grid h-32 w-full max-w-sm place-items-center rounded-card border-2 border-dashed border-line bg-surface">{over ? "Hello, mouse" : "Come over here"}</div>;
};

export default Example;
