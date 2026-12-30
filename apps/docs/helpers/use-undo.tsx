"use client";

import { Button, Input, useUndo } from "@yaykit/ui";

const Example = () => {
  const { value, set, undo, redo, canUndo, canRedo } = useUndo("");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input aria-label="Title" placeholder="Type, then undo" value={value} onChange={(event) => set(event.target.value)} />
      <div className="flex gap-2">
        <Button size="sm" variant="paper" disabled={!canUndo} onClick={undo}>Undo</Button>
        <Button size="sm" variant="paper" disabled={!canRedo} onClick={redo}>Redo</Button>
      </div>
    </div>
  );
};

export default Example;
