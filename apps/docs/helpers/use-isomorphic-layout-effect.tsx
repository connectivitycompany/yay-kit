"use client";

import { useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [lines, setLines] = useState(0);
  // runs before the browser paints, so nobody sees the 0
  useIsomorphicLayoutEffect(() => {
    setLines(ref.current!.getClientRects().length && Math.round(ref.current!.offsetHeight / 24));
  }, []);
  return (
    <div className="w-56">
      <p ref={ref} className="m-0 leading-6">This text was measured before you saw it, so nothing jumped.</p>
      <p className="text-sm text-fg-muted">{lines} lines</p>
    </div>
  );
};

export default Example;
