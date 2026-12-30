"use client";

import { useState } from "react";
import { Button, toast, useEventCallback } from "@yaykit/ui";

const Example = () => {
  const [count, setCount] = useState(0);
  // `say` never changes, but always knows the newest count
  const say = useEventCallback(() => toast(`You’re at ${count}`));
  return (
    <div className="flex gap-3">
      <Button variant="paper" onClick={() => setCount((was) => was + 1)}>Count {count}</Button>
      <Button onClick={() => setTimeout(say, 1000)}>Tell me in a second</Button>
    </div>
  );
};

export default Example;
