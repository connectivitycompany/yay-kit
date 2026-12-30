"use client";

import { useRef } from "react";
import { Button, useClickOutside, useToggle } from "@yaykit/ui";

const Example = () => {
  const [open, toggle, setOpen] = useToggle();
  const box = useRef<HTMLDivElement>(null);
  useClickOutside(box, () => setOpen(false), open);
  return (
    <div ref={box} className="flex h-32 flex-col items-center gap-3">
      <Button aria-expanded={open} onClick={toggle}>Options</Button>
      {open ? <p className="m-0 rounded-card border-2 border-line bg-surface px-4 py-3">Press anywhere else to close me.</p> : null}
    </div>
  );
};

export default Example;
