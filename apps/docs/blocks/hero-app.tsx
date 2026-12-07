"use client";

import { Badge, Button, DeviceFrame } from "@yaykit/ui";

const shot = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><rect width="1200" height="600" fill="#fffbf4"/><rect x="40" y="40" width="360" height="520" rx="24" fill="#f7eedf"/><rect x="440" y="40" width="720" height="250" rx="24" fill="#ffc531"/><rect x="440" y="310" width="350" height="250" rx="24" fill="#d7381b"/><rect x="810" y="310" width="350" height="250" rx="24" fill="#5aa9ff"/></svg>`)}`;

export default function HeroAppBlock() {
  return (
    <section aria-labelledby="ha-title" className="flex w-full flex-col items-center gap-8 pt-6 text-center">
      <Badge variant="sunny" tilt="left">v2.0 is here</Badge>
      <h2 id="ha-title" className="m-0 max-w-3xl font-display text-[clamp(2.25rem,6vw,4.25rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">The calm way to run a sticker shop.</h2>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg">Start free</Button>
        <Button size="lg" variant="ghost">Watch the tour →</Button>
      </div>
      <DeviceFrame device="browser" url="app.stickershop.example" className="max-w-4xl -rotate-[0.6deg]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shot} alt="The app's home screen" />
      </DeviceFrame>
    </section>
  );
}
