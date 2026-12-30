"use client";

import { useState } from "react";
import { Slider, useThrottle } from "@yaykit/ui";

const Example = () => {
  const [value, setValue] = useState(50);
  const slow = useThrottle(value, 400);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Slider aria-label="Volume" value={[value]} onValueChange={([next]) => setValue(next ?? 0)} />
      <p className="m-0 tabular-nums">Now {value}, sent {slow}</p>
    </div>
  );
};

export default Example;
