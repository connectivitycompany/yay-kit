"use client";

import { Button, useCounter, useQueue } from "@yaykit/ui";

const Example = () => {
  const { first, size, add, next } = useQueue(["Nora", "Tomas", "Aiko"]);
  const { count, up } = useCounter(1);
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="m-0">{first ? <>Now serving <b>{first}</b>, {size - 1} waiting</> : "Nobody is waiting"}</p>
      <div className="flex gap-2">
        <Button size="sm" disabled={!size} onClick={next}>Next, please</Button>
        <Button size="sm" variant="paper" onClick={() => { add(`Guest ${count}`); up(); }}>Join the line</Button>
      </div>
    </div>
  );
};

export default Example;
