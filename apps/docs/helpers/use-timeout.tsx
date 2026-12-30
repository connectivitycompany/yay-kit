"use client";

import { useState } from "react";
import { Button, useTimeout } from "@yaykit/ui";

const Example = () => {
  const [sent, setSent] = useState<"no" | "soon" | "yes">("no");
  useTimeout(() => setSent("yes"), sent === "soon" ? 3000 : null);
  return (
    <div className="flex items-center gap-3">
      {sent === "no" ? <Button onClick={() => setSent("soon")}>Send</Button> : null}
      {sent === "soon" ? <Button variant="paper" onClick={() => setSent("no")}>Undo sending</Button> : null}
      {sent === "yes" ? <><p className="m-0">Sent.</p><Button size="sm" variant="ghost" onClick={() => setSent("no")}>Again</Button></> : null}
    </div>
  );
};

export default Example;
