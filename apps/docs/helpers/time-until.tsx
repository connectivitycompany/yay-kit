"use client";

import { useState } from "react";
import { timeUntil, useInterval, useIsClient } from "@yaykit/ui";

const Example = () => {
  const [now, setNow] = useState(() => new Date());
  useInterval(() => setNow(new Date()), 1000);
  const client = useIsClient();
  const { days, hours, minutes, seconds } = timeUntil(new Date(now.getFullYear() + 1, 0, 1), now);
  return <p className="m-0 text-xl font-bold tabular-nums">{client ? `${days} days, ${hours} h ${minutes} min ${seconds} s to New Year` : ""}</p>;
};

export default Example;
