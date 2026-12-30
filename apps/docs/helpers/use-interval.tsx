"use client";

import { Button, useCounter, useInterval, useToggle } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  const [on, toggle] = useToggle();
  useInterval(up, on ? 1000 : null);
  return (
    <div className="flex items-center gap-4">
      <output className="w-10 text-2xl font-bold tabular-nums">{count}</output>
      <Button variant="paper" onClick={toggle}>{on ? "Pause" : "Start"}</Button>
    </div>
  );
};

export default Example;
