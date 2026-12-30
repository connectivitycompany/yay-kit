"use client";

import { useSafeArea } from "@yaykit/ui";

const Example = () => {
  const { top, bottom } = useSafeArea();
  return <p className="m-0">Keep {top}px free at the top and {bottom}px at the bottom.</p>;
};

export default Example;
