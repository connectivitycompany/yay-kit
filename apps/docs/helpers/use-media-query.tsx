"use client";

import { Badge, useMediaQuery } from "@yaykit/ui";

const Example = () => {
  const wide = useMediaQuery("(min-width: 60rem)");
  return <Badge>{wide ? "Room for two columns" : "One column"}</Badge>;
};

export default Example;
