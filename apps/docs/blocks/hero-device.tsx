"use client";

import { Button, DeviceScroll } from "@yaykit/ui";

const screen = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750"><rect width="1200" height="750" fill="#fffbf4"/><rect x="0" y="0" width="240" height="750" fill="#f7eedf"/><rect x="290" y="60" width="860" height="80" rx="20" fill="#ffc531"/><rect x="290" y="180" width="270" height="160" rx="24" fill="#d7381b"/><rect x="585" y="180" width="270" height="160" rx="24" fill="#3fc1a0"/><rect x="880" y="180" width="270" height="160" rx="24" fill="#5aa9ff"/><rect x="290" y="380" width="860" height="320" rx="24" fill="#eadfcb"/></svg>`)}`;

export default function HeroDeviceBlock() {
  return (
    <DeviceScroll
      className="w-full"
      title={
        <div className="flex flex-col items-center gap-4">
          <h2 className="m-0 font-display text-[clamp(2.25rem,6vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">Your whole sticker shop, on one screen.</h2>
          <Button size="lg">Try it free</Button>
        </div>
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={screen} alt="The shop dashboard with stats and orders" />
    </DeviceScroll>
  );
}
