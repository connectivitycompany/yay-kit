"use client";

import { Badge, Button, HoloCard } from "@yaykit/ui";

export default function PricingSingleBlock() {
  return (
    <section aria-labelledby="ps-title" className="mx-auto flex w-full max-w-md flex-col items-center gap-6 text-center">
      <h2 id="ps-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">One plan. Everything.</h2>
      <HoloCard className="w-full">
        <div className="flex flex-col items-center gap-4 p-8">
          <Badge variant="tomato" tilt="right">Most people pick this</Badge>
          <p className="m-0"><span className="font-display text-6xl font-extrabold">$12</span> <span className="text-fg-muted">/ month</span></p>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-start">
            {["Unlimited designs", "Holo, matte and vinyl", "Free reprints", "Cancel any time"].map((f) => <li key={f}>✓ {f}</li>)}
          </ul>
          <Button size="lg" className="w-full">Start free for 14 days</Button>
        </div>
      </HoloCard>
    </section>
  );
}
