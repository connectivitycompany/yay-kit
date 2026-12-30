"use client";

import { useState } from "react";
import { Input, useDebounce } from "@yaykit/ui";

const Example = () => {
  const [text, setText] = useState("");
  const search = useDebounce(text, 500);
  return (
    <div className="flex flex-col items-center gap-3">
      <Input type="search" aria-label="Search" placeholder="Type quickly" value={text} onChange={(event) => setText(event.target.value)} />
      <p className="m-0 h-6">{search ? `Searching for “${search}”` : ""}</p>
    </div>
  );
};

export default Example;
