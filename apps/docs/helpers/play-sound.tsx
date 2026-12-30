"use client";

import { Button, playSound } from "@yaykit/ui";

const Example = () => {
  const names = ["pop", "peel", "slap", "stamp", "tick", "success", "error"] as const;
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {names.map((name) => <Button key={name} size="sm" variant="paper" onClick={() => playSound(name)}>{name}</Button>)}
    </div>
  );
};

export default Example;
