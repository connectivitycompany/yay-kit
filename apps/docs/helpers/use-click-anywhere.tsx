"use client";

import { useClickAnywhere, useCounter } from "@yaykit/ui";

const Example = () => {
  const { count, up } = useCounter();
  useClickAnywhere(up);
  return <p className="m-0 text-lg">{count === 1 ? "1 click" : `${count} clicks`} on this page</p>;
};

export default Example;
