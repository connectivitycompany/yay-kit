"use client";

import { useIsClient } from "@yaykit/ui";

const Example = () => {
  const client = useIsClient();
  return <p className="m-0">{client ? `It’s ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} where you are` : "One moment…"}</p>;
};

export default Example;
