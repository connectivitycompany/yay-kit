"use client";

import { SegmentedControl, useUrlState } from "@yaykit/ui";

const Example = () => {
  const [size, setSize] = useUrlState("size", "all");
  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentedControl aria-label="Size" value={size} onValueChange={setSize} options={["all", "small", "large"].map((value) => ({ value, label: value }))} />
      <p className="m-0 text-sm text-fg-muted">Look at the address bar.</p>
    </div>
  );
};

export default Example;
