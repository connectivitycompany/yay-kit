"use client";

import { useState } from "react";
import { highlightParts, Input } from "@yaykit/ui";

const Example = () => {
  const [query, setQuery] = useState("pick");
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="m-0 text-lg">{highlightParts("Pick a date with the Date Picker", query).map(({ text, match }, i) => (match ? <mark key={i} className="rounded-[4px] bg-accent text-on-accent">{text}</mark> : text))}</p>
      <Input type="search" aria-label="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
    </div>
  );
};

export default Example;
