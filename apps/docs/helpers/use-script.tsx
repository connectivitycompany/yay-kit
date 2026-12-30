"use client";

import { Badge, Button, useScript, useToggle } from "@yaykit/ui";

const Example = () => {
  const [on, toggle, set] = useToggle();
  // any address works: a map, a payment form, a chat window
  const status = useScript(on ? "data:text/javascript,window.demoLoaded=true" : null);
  return (
    <div className="flex items-center gap-4">
      <Button disabled={on} onClick={toggle}>Load it</Button>
      <Badge>{status}</Badge>
    </div>
  );
};

export default Example;
