"use client";

import { useIdle } from "@yaykit/ui";

const Example = () => {
  const idle = useIdle(5000);
  return <p className="m-0">{idle ? "Still there?" : "Don’t touch anything for five seconds."}</p>;
};

export default Example;
