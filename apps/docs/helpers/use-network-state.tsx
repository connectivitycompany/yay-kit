"use client";

import { Status, useNetworkState } from "@yaykit/ui";

const Example = () => {
  const { online, speed } = useNetworkState();
  return <Status tone={online ? "online" : "offline"}>{online ? `Online${speed ? `, about ${speed}` : ""}` : "You’re offline"}</Status>;
};

export default Example;
