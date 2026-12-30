"use client";

import { useState } from "react";
import { Input, useRenderCount } from "@yaykit/ui";

const Example = () => {
  const count = useRenderCount();
  const [text, setText] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <Input aria-label="Text" placeholder="Every letter draws again" value={text} onChange={(event) => setText(event.target.value)} />
      <p className="m-0">Drawn {count === 1 ? "once" : `${count} times`}</p>
    </div>
  );
};

export default Example;
