"use client";

import { useState } from "react";
import { Button, useCounter, useOptimisticList } from "@yaykit/ui";

const Example = () => {
  const { items, saving, run } = useOptimisticList(["Milk"]);
  const [said, setSaid] = useState("");
  const { count, up } = useCounter(1);
  const send = async (works: boolean) => {
    up();
    // pretend to save: a second later it works, or it doesn't
    const save = () => new Promise<void>((yes, no) => setTimeout(works ? yes : no, 1000));
    setSaid((await run((list) => [...list, `Thing ${count}`], save)) ? "Saved" : "That didn’t work, so it’s gone again");
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="m-0">{items.join(", ")}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" onClick={() => send(true)}>Add</Button>
        <Button size="sm" variant="paper" onClick={() => send(false)}>Add, but fail</Button>
      </div>
      <p role="status" className="m-0 h-6 text-sm text-fg-muted">{saving ? "Saving…" : said}</p>
    </div>
  );
};

export default Example;
