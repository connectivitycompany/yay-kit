"use client";

import { Button, useMap } from "@yaykit/ui";

const Example = () => {
  const [votes, { set, clear }] = useMap<string, number>([["Tea", 2], ["Coffee", 3]]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {[...votes].map(([drink, count]) => <Button key={drink} variant="paper" onClick={() => set(drink, count + 1)}>{drink} {count}</Button>)}
      <Button variant="ghost" onClick={() => { clear(); set("Tea", 0); set("Coffee", 0); }}>Clear</Button>
    </div>
  );
};

export default Example;
