"use client";

import { Button, useRetry, useToggle } from "@yaykit/ui";

const Example = () => {
  const [on, toggle] = useToggle();
  // pretend the server wakes up on the fourth try
  const { tries, done } = useRetry(() => tries >= 3, { every: 700, on });
  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="paper" onClick={toggle}>{on ? "Start over" : "Connect"}</Button>
      <p role="status" className="m-0 h-6">{on ? (done ? `Connected after ${tries} tries` : `Trying, ${tries} so far`) : ""}</p>
    </div>
  );
};

export default Example;
