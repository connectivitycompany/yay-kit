"use client";

import { Switch, useScrollLock, useToggle } from "@yaykit/ui";

const Example = () => {
  const [locked, toggle] = useToggle();
  useScrollLock(locked);
  return (
    <label className="flex cursor-pointer items-center gap-3 font-semibold">
      <Switch checked={locked} onCheckedChange={toggle} /> Stop this page from scrolling
    </label>
  );
};

export default Example;
