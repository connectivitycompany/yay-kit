"use client";

import { Button, useCounter, useRenderInfo } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  useRenderInfo("Example");
  return (
    <div className="flex items-center gap-4">
      <Button onClick={up}>Draw {count}</Button>
      <p className="m-0 text-sm text-fg-muted">Open your browser’s console.</p>
    </div>
  );
};

export default Example;
