"use client";

import { useWindowSize } from "@yaykit/ui";

const Example = () => {
  const { width, height } = useWindowSize();
  return <p className="m-0 font-mono text-2xl font-bold tabular-nums">{width} × {height}</p>;
};

export default Example;
