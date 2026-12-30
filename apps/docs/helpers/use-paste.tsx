"use client";

import { useState } from "react";
import { usePaste } from "@yaykit/ui";

const Example = () => {
  const [got, setGot] = useState("Paste something, anywhere on the page");
  usePaste(({ text, files }) => setGot(files[0] ? `A file: ${files[0].name}` : text.slice(0, 80)));
  return <p role="status" className="m-0 max-w-sm break-words">{got}</p>;
};

export default Example;
