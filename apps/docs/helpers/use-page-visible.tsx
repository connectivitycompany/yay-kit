"use client";

import { usePageVisible, usePrevious } from "@yaykit/ui";

const Example = () => {
  const visible = usePageVisible();
  const before = usePrevious(visible);
  return <p className="m-0">{before === false ? "Welcome back! You were in another tab." : "Go to another tab and come back."}</p>;
};

export default Example;
