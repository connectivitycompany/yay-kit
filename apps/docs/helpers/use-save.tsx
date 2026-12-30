"use client";

import { Button, Switch, useSave, useToggle } from "@yaykit/ui";

const Example = () => {
  const [works, toggle] = useToggle(true);
  const { busy, error, save } = useSave("Couldn’t save. Please try again.");
  // pretend to save
  const send = () => save(() => new Promise<void>((yes, no) => setTimeout(works ? yes : no, 900)));
  return (
    <div className="flex flex-col items-center gap-3">
      <Button disabled={busy} onClick={send}>{busy ? "Saving…" : "Save"}</Button>
      <label className="flex cursor-pointer items-center gap-2 text-sm"><Switch checked={works} onCheckedChange={toggle} /> The server works</label>
      <p role="alert" className="m-0 h-6 text-sm text-danger">{error}</p>
    </div>
  );
};

export default Example;
