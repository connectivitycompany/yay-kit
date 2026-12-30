"use client";

import { useCounter, usePageLeave } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  usePageLeave(up);
  return <p className="m-0">Your mouse left this page {count === 1 ? "once" : `${count} times`}.</p>;
};

export default Example;
