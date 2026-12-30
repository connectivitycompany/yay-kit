"use client";

import { useRef } from "react";
import { SegmentedControl, useDarkMode } from "@yaykit/ui";

const Example = () => {
  const ref = useRef<HTMLDivElement>(null);
  // leave the ref out to change the whole page
  const { mode, setMode } = useDarkMode({ key: "demo-theme", ref });
  return (
    <div ref={ref} className="rounded-card border-2 border-line bg-canvas p-8 text-fg">
      <SegmentedControl aria-label="Theme" value={mode} onValueChange={(next) => setMode(next as typeof mode)} options={[{ value: "system", label: "System" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
    </div>
  );
};

export default Example;
