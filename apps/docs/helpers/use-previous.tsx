"use client";

import { Button, useCounter, usePrevious } from "@yaykit/ui";

const Example = () => {
  const { count, up, down } = useCounter(20);
  const before = usePrevious(count);
  return (
    <div className="flex items-center gap-4">
      <Button variant="paper" onClick={down}>Colder</Button>
      <p className="m-0 tabular-nums">{count}°{before === undefined ? "" : count > before ? ", warmer than before" : ", colder than before"}</p>
      <Button variant="paper" onClick={up}>Warmer</Button>
    </div>
  );
};

export default Example;
