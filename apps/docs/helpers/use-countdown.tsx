"use client";

import { Button, useCountdown } from "@yaykit/ui";

const Example = () => {
  const { left, running, start, pause, reset } = useCountdown(30);
  return (
    <div className="flex flex-col items-center gap-3">
      <p role="timer" className="m-0 text-4xl font-bold tabular-nums">0:{String(left).padStart(2, "0")}</p>
      <div className="flex gap-2">
        <Button size="sm" onClick={running ? pause : start} disabled={!left}>{running ? "Pause" : "Start"}</Button>
        <Button size="sm" variant="paper" onClick={reset}>Reset</Button>
      </div>
    </div>
  );
};

export default Example;
