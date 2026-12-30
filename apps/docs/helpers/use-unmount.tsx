"use client";

import { Button, toast, useToggle, useUnmount } from "@yaykit/ui";

const Note = () => {
  useUnmount(() => toast("The note is gone"));
  return <p className="m-0">I’m a note</p>;
};

const Example = () => {
  const [open, toggle] = useToggle(true);
  return (
    <div className="flex items-center gap-4">
      <Button variant="paper" onClick={toggle}>{open ? "Close the note" : "Open the note"}</Button>
      {open ? <Note /> : null}
    </div>
  );
};

export default Example;
