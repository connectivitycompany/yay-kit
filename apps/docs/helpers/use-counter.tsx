"use client";

import { Button, useCounter } from "@yaykit/ui";

const Example = () => {
  const { count, up, down, atMin, atMax } = useCounter(1, { min: 1, max: 5 });
  return (
    <div className="flex items-center gap-4">
      <Button variant="paper" aria-label="One less" disabled={atMin} onClick={down}>−</Button>
      <output className="w-8 text-center text-2xl font-bold tabular-nums">{count}</output>
      <Button variant="paper" aria-label="One more" disabled={atMax} onClick={up}>+</Button>
    </div>
  );
};

export default Example;
