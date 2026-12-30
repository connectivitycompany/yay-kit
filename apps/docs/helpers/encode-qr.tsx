"use client";

import { useState } from "react";
import { encodeQr, Input } from "@yaykit/ui";

const Example = () => {
  const [text, setText] = useState("https://yaykit.co");
  const rows = encodeQr(text || " ");
  const path = rows.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <div className="flex flex-col items-center gap-4">
      <svg role="img" aria-label={`QR code for ${text}`} viewBox={`-3 -3 ${rows.length + 6} ${rows.length + 6}`} className="size-40 bg-white" shapeRendering="crispEdges"><path d={path} fill="#000" /></svg>
      <Input aria-label="Text" maxLength={80} value={text} onChange={(event) => setText(event.target.value)} />
    </div>
  );
};

export default Example;
