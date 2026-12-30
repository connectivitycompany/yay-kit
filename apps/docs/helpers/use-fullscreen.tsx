"use client";

import { useRef } from "react";
import { Button, useFullscreen } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { full, supported, toggle } = useFullscreen(ref);
  return (
    <div ref={ref} className="grid h-44 w-full max-w-sm place-items-center rounded-card border-2 border-line bg-surface">
      {supported ? <Button onClick={toggle}>{full ? "Make it small again" : "Fill the screen"}</Button> : <p className="m-0">This browser can’t do that here.</p>}
    </div>
  );
};

export default Example;
