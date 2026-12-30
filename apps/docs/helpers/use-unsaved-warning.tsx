"use client";

import { useState } from "react";
import { Textarea, useUnsavedWarning } from "@yaykit/ui";

const Example = () => {
  const [text, setText] = useState("");
  useUnsavedWarning(text !== "");
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea aria-label="Letter" placeholder="Write something" value={text} onChange={(event) => setText(event.target.value)} />
      <p className="m-0 text-sm text-fg-muted">{text ? "Now try to reload the page." : "Nothing to lose yet."}</p>
    </div>
  );
};

export default Example;
