"use client";

import { useState } from "react";
import { Button, useIsMounted } from "@yaykit/ui";

const Example = () => {
  const [busy, setBusy] = useState(false);
  const isMounted = useIsMounted();
  const load = async () => {
    setBusy(true);
    await new Promise((done) => setTimeout(done, 1000));
    // someone may have left by now
    if (isMounted()) setBusy(false);
  };
  return <Button disabled={busy} onClick={load}>{busy ? "Loading…" : "Load"}</Button>;
};

export default Example;
