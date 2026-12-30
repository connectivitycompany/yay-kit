"use client";

import { flushSync } from "react-dom";
import { Button, cn, useToggle, withViewTransition } from "@yaykit/ui";

const Example = () => {
  const [big, , setBig] = useToggle();
  return (
    <div className="flex h-40 flex-col items-center gap-4">
      <Button onClick={() => withViewTransition(() => flushSync(() => setBig(!big)))}>Change it</Button>
      <div className={cn("bg-primary", big ? "size-24 rounded-full" : "size-12 rounded-sticker")} style={{ viewTransitionName: "demo-shape" }} />
    </div>
  );
};

export default Example;
