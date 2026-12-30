"use client";

import { useState } from "react";
import { Button, lastInputWasPointer } from "@yaykit/ui";

const Example = () => {
  const [said, setSaid] = useState("Click me, then try Enter");
  return <Button onClick={() => setSaid(lastInputWasPointer() ? "That was a click" : "That was a key")}>{said}</Button>;
};

export default Example;
