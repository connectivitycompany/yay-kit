"use client";

import { Textarea, useCounter, useDebouncedCallback } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  const save = useDebouncedCallback(up, 800);
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea aria-label="Note" placeholder="Write. It saves when you pause." onChange={() => save()} onBlur={save.flush} />
      <p className="m-0 text-sm text-fg-muted">Saved {count === 1 ? "once" : `${count} times`}</p>
    </div>
  );
};

export default Example;
