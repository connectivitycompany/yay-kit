"use client";

import { cn, useKeyPress } from "@yaykit/ui";

const Example = () => {
  const left = useKeyPress("ArrowLeft"), right = useKeyPress("ArrowRight");
  const key = "rounded-sticker border-2 border-line px-5 py-3 text-xl font-bold transition-colors duration-100";
  return (
    <div className="flex gap-3">
      <kbd className={cn(key, left && "bg-primary text-on-primary")}>←</kbd>
      <kbd className={cn(key, right && "bg-primary text-on-primary")}>→</kbd>
    </div>
  );
};

export default Example;
