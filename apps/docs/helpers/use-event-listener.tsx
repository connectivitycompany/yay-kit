"use client";

import { useState } from "react";
import { useEventListener } from "@yaykit/ui";

const Example = () => {
  const [said, setSaid] = useState("Nothing copied yet");
  useEventListener("copy", () => setSaid(`Copied “${getSelection()}”`), () => document);
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p className="m-0 font-display text-xl font-bold">Select some of this and copy it</p>
      <p role="status" className="m-0 text-fg-muted">{said}</p>
    </div>
  );
};

export default Example;
