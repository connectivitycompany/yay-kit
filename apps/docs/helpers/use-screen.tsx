"use client";

import { useScreen } from "@yaykit/ui";

const Example = () => {
  const { width, height, pixelRatio } = useScreen();
  return <p className="m-0 font-mono tabular-nums">{width} × {height}, {pixelRatio} pixels per CSS pixel</p>;
};

export default Example;
