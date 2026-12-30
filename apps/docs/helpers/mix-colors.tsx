"use client";

import { useState } from "react";
import { mixColors, readableOn, Slider } from "@yaykit/ui";

const Example = () => {
  const [amount, setAmount] = useState(50);
  const mixed = mixColors("#0f6e4f", "#f5b83d", amount / 100);
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <div className="grid h-24 w-full place-items-center rounded-card font-mono font-bold" style={{ background: mixed, color: readableOn(mixed) === "dark" ? "#000" : "#fff" }}>{mixed}</div>
      <Slider aria-label="How much of the second color" value={[amount]} onValueChange={([next]) => setAmount(next ?? 0)} />
    </div>
  );
};

export default Example;
