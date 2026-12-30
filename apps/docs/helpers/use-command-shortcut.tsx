"use client";

import { useCallback, useState } from "react";
import { Kbd, useCommandShortcut } from "@yaykit/ui";

const Example = () => {
  const [open, setOpen] = useState(false);
  useCommandShortcut(useCallback(() => setOpen((was) => !was), []), "j");
  return <p className="m-0">Press <Kbd>⌘</Kbd> or <Kbd>Ctrl</Kbd> and <Kbd>J</Kbd>. The panel is {open ? "open" : "closed"}.</p>;
};

export default Example;
