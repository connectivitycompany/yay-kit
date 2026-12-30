"use client";

import { cn, useDrag } from "@yaykit/ui";

const Example = () => {
  const { x, y, dragging, dragProps } = useDrag({ start: { x: 20, y: 20 }, limits: { x: [0, 200], y: [0, 120] } });
  return (
    <div className="relative h-44 w-66 rounded-card border-2 border-dashed border-line bg-surface">
      <div {...dragProps} role="button" tabIndex={0} aria-label="Drag, or use the arrow keys" className={cn("absolute grid size-14 place-items-center rounded-sticker bg-accent font-bold text-on-accent outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus", dragging ? "cursor-grabbing" : "cursor-grab")} style={{ ...dragProps.style, left: x, top: y }}>Drag</div>
    </div>
  );
};

export default Example;
