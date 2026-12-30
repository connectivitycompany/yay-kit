"use client";

import { Button, Input, useLocalStorage } from "@yaykit/ui";

const Example = () => {
  const [name, setName, remove] = useLocalStorage("demo-name", "");
  return (
    <div className="flex flex-col items-center gap-3">
      <Input aria-label="Your name" placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} />
      <p className="m-0 text-sm text-fg-muted">Reload the page. It’s still there.</p>
      <Button size="sm" variant="paper" disabled={!name} onClick={remove}>Forget it</Button>
    </div>
  );
};

export default Example;
