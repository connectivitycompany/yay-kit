"use client";

import { useState } from "react";
import { colorFromText, initials, Input } from "@yaykit/ui";

const Example = () => {
  const [name, setName] = useState("Nora Lindqvist");
  return (
    <div className="flex flex-col items-center gap-4">
      <span aria-hidden="true" className="grid size-16 place-items-center rounded-full text-xl font-bold text-white" style={{ background: colorFromText(name) }}>{initials(name)}</span>
      <Input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
    </div>
  );
};

export default Example;
