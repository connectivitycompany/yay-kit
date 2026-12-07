"use client";

import { LogoCloud } from "@yaykit/ui";

export default function LogoStripBlock() {
  return (
    <div className="w-full rounded-card border-y-2 border-dashed border-line py-6">
      <LogoCloud variant="marquee" title="As seen at" logos={["Paper Cat Café", "Holo Records", "Fern & Co", "Tiny Tomato", "Night Owl Books", "Sunny Skates", "Pixel Bakery"].map((name) => ({ name }))} />
    </div>
  );
}
