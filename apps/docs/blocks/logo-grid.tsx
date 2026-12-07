"use client";

import { LogoCloud } from "@yaykit/ui";

export default function LogoGridBlock() {
  return <LogoCloud className="w-full" title="Stuck on 12,000 laptops, including these shops" logos={["Paper Cat Café", "Holo Records", "Fern & Co", "Tiny Tomato", "Night Owl Books", "Sunny Skates"].map((name) => ({ name }))} />;
}
