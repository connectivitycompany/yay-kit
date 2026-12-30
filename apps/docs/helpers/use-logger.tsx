"use client";

import { Button, useCounter, useLogger } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  useLogger("Example", count);
  return (
    <div className="flex items-center gap-4">
      <Button onClick={up}>Change the value to {count + 1}</Button>
      <p className="m-0 text-sm text-fg-muted">Open your browser’s console.</p>
    </div>
  );
};

export default Example;
