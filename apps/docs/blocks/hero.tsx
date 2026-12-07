"use client";

import { Avatar, AvatarFallback, AvatarGroup, Badge, Button, Sticker } from "@yaykit/ui";

export default function HeroBlock() {
  return (
    <section aria-labelledby="hero-title" className="grid w-full items-center gap-10 py-6 md:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col items-start gap-5">
        <Badge variant="sunny" tilt="left">New · Holo week</Badge>
        <h2 id="hero-title" className="m-0 font-display text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-balance">
          Print stickers people actually keep.
        </h2>
        <p className="m-0 max-w-[46ch] text-lg leading-relaxed text-fg-muted text-pretty">
          Upload your art, pick a finish, and we die-cut every sticker with a thick white edge. Ships in 3 days.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg">Start a pack</Button>
          <Button size="lg" variant="paper">See examples</Button>
        </div>
        <div className="flex items-center gap-3 text-sm text-fg-muted">
          <AvatarGroup>
            <Avatar size="sm"><AvatarFallback tone="tomato">AP</AvatarFallback></Avatar>
            <Avatar size="sm"><AvatarFallback tone="mint">BO</AvatarFallback></Avatar>
            <Avatar size="sm"><AvatarFallback tone="sky">CM</AvatarFallback></Avatar>
          </AvatarGroup>
          Loved by 12,000+ makers
        </div>
      </div>
      <div aria-hidden="true" className="relative grid h-80 place-items-center">
        <Sticker shape="circle" tilt="left" className="absolute left-[8%] top-[6%] grid size-28 place-items-center bg-primary font-display text-2xl font-extrabold text-on-primary">yay!</Sticker>
        <Sticker tilt="right" peel className="grid h-44 w-56 place-items-center bg-accent font-display text-4xl font-extrabold text-on-accent">HOLO</Sticker>
        <Sticker shape="pill" tilt="left" className="absolute bottom-[8%] right-[6%] bg-success px-6 py-3 font-display text-xl font-extrabold text-on-success">fresh cut</Sticker>
        <Sticker shape="circle" className="absolute right-[12%] top-[10%] grid size-16 place-items-center bg-berry text-3xl text-[#fff]">★</Sticker>
      </div>
    </section>
  );
}
