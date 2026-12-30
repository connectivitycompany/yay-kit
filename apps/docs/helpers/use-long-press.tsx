"use client";

import { useState } from "react";
import { Button, useLongPress } from "@yaykit/ui";

const Example = () => {
  const [said, setSaid] = useState("Tap or hold");
  const press = useLongPress(() => setSaid("That was a long press"));
  return <Button {...press} onClick={() => setSaid("Just a tap")} className="select-none [-webkit-touch-callout:none]">{said}</Button>;
};

export default Example;
