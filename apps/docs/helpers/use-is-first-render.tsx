"use client";

import { Button, useCounter, useIsFirstRender } from "@yaykit/ui";

const Example = () => {
  const first = useIsFirstRender();
  const { count, up } = useCounter();
  return (
    <div className="flex items-center gap-4">
      <Button variant="paper" onClick={up}>Draw again</Button>
      <p className="m-0">{first ? "This is my first time" : `I’ve drawn ${count} more ${count === 1 ? "time" : "times"}`}</p>
    </div>
  );
};

export default Example;
