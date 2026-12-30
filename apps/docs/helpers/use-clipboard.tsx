"use client";

import { Button, useClipboard } from "@yaykit/ui";

const Example = () => {
  const { copy, copied } = useClipboard();
  return <Button onClick={() => copy("https://yaykit.co")}>{copied ? "Copied" : "Copy the link"}</Button>;
};

export default Example;
