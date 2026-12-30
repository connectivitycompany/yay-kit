"use client";

import { Button, useWindowScroll } from "@yaykit/ui";

const Example = () => {
  const { y, scrollTo } = useWindowScroll();
  return (
    <div className="flex items-center gap-4">
      <p className="m-0 w-28 font-mono tabular-nums">{y}px down</p>
      <Button variant="paper" disabled={y === 0} onClick={() => scrollTo({ y: 0 })}>Back to top</Button>
    </div>
  );
};

export default Example;
