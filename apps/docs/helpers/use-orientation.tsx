"use client";

import { cn, useOrientation } from "@yaykit/ui";

const Example = () => {
  const orientation = useOrientation();
  return (
    <div className="flex flex-col items-center gap-3">
      <div aria-hidden="true" className={cn("rounded-[8px] border-3 border-fg transition-all duration-300 motion-reduce:transition-none", orientation === "portrait" ? "h-20 w-12" : "h-12 w-20")} />
      <p className="m-0">{orientation}</p>
    </div>
  );
};

export default Example;
