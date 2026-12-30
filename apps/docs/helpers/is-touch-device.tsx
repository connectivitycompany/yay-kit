"use client";

import { isTouchDevice, useIsClient } from "@yaykit/ui";

const Example = () => {
  const client = useIsClient();
  return <p className="m-0">{client ? (isTouchDevice() ? "You’re using fingers" : "You’re using a mouse") : ""}</p>;
};

export default Example;
