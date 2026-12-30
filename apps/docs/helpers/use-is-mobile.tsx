"use client";

import { useIsMobile } from "@yaykit/ui";

const Example = () => {
  const mobile = useIsMobile();
  return <p className="m-0">{mobile ? "Show the bottom bar" : "Show the sidebar"}</p>;
};

export default Example;
