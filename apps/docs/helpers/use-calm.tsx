"use client";

import { cn, useCalm } from "@yaykit/ui";

const Example = () => {
  const calm = useCalm();
  return (
    <div className="flex flex-col items-center gap-4">
      <div aria-hidden="true" className={cn("size-10 rounded-sticker bg-primary", !calm && "animate-spin")} />
      <p className="m-0">{calm ? "You asked for less motion, so I sit still." : "Your device allows motion."}</p>
    </div>
  );
};

export default Example;
