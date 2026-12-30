"use client";

import { useBattery } from "@yaykit/ui";

const Example = () => {
  const { supported, level = 0, charging } = useBattery();
  return <p className="m-0">{supported ? `${Math.round(level * 100)}%${charging ? ", charging" : ""}` : "This browser doesn’t say."}</p>;
};

export default Example;
