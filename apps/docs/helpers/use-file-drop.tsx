"use client";

import { useRef, useState } from "react";
import { cn, useFileDrop } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [names, setNames] = useState<string[]>([]);
  const over = useFileDrop(ref, (files) => setNames(files.map(({ name }) => name)), { accept: "image/*" });
  return (
    <div ref={ref} className={cn("grid h-32 w-full max-w-sm place-items-center rounded-card border-2 border-dashed border-line bg-surface px-4 text-center", over && "border-primary")}>
      {over ? "Let go" : names.length ? names.join(", ") : "Drop a picture here. It stays on your computer."}
    </div>
  );
};

export default Example;
