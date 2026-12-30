"use client";

import { useRef, useState } from "react";
import { animateNumber, Button, formatPrice, useUnmount } from "@yaykit/ui";

const Example = () => {
  const [sum, setSum] = useState(0);
  const stop = useRef(() => {});
  const to = (next: number) => {
    stop.current();
    stop.current = animateNumber(sum, next, setSum);
  };
  useUnmount(() => stop.current());
  return (
    <div className="flex flex-col items-center gap-3">
      <output className="text-4xl font-bold tabular-nums">{formatPrice(sum, "EUR", { locale: "en" })}</output>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => to(sum + 250)}>Add 250</Button>
        <Button size="sm" variant="paper" onClick={() => to(0)}>Empty it</Button>
      </div>
    </div>
  );
};

export default Example;
