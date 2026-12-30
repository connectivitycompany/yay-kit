"use client";

import { Button, useSet } from "@yaykit/ui";

const Example = () => {
  const [picked, { toggle }] = useSet(["Red"]);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2">
        {["Red", "Green", "Blue"].map((color) => <Button key={color} size="sm" variant={picked.has(color) ? "solid" : "paper"} aria-pressed={picked.has(color)} onClick={() => toggle(color)}>{color}</Button>)}
      </div>
      <p className="m-0">{picked.size} picked</p>
    </div>
  );
};

export default Example;
