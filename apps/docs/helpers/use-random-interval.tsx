"use client";

import { useState } from "react";
import { Button, useRandomInterval, useToggle } from "@yaykit/ui";

const Example = () => {
  const [tall, setTall] = useState([3, 5, 2, 4]);
  const [on, toggle] = useToggle();
  useRandomInterval(() => setTall((was) => was.map(() => 1 + Math.ceil(Math.random() * 5))), on ? [150, 600] : null);
  return (
    <div className="flex items-center gap-6">
      <div aria-hidden="true" className="flex h-12 items-end gap-1">
        {tall.map((size, i) => <span key={i} className="w-2 rounded-pill bg-primary transition-[height] duration-150 motion-reduce:transition-none" style={{ height: size * 8 }} />)}
      </div>
      <Button variant="paper" onClick={toggle}>{on ? "Stop" : "Play"}</Button>
    </div>
  );
};

export default Example;
