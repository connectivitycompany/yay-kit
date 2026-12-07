"use client";

import { Badge, Button, Input, Sticker } from "@yaykit/ui";

export default function HeroSplitBlock() {
  return (
    <section aria-labelledby="hs-title" className="grid w-full items-center gap-10 py-6 md:grid-cols-2">
      <div className="flex flex-col items-start gap-5">
        <Badge variant="mint" tilt="left">For small shops</Badge>
        <h2 id="hs-title" className="m-0 font-display text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">Merch that sells itself.</h2>
        <p className="m-0 max-w-[44ch] text-lg text-fg-muted">Turn your logo into stickers, pins and tees. No minimums, no warehouse.</p>
        <form className="flex w-full max-w-md gap-2" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="hs-email" className="sr-only">Email</label>
          <Input id="hs-email" type="email" placeholder="you@shop.com" autoComplete="email" />
          <Button type="submit">Get a quote</Button>
        </form>
      </div>
      <div aria-hidden="true" className="relative h-80 overflow-hidden rounded-card border-[6px] border-[#fff] bg-primary shadow-sticker-lift">
        <Sticker shape="circle" tilt="left" className="absolute left-8 top-8 grid size-28 place-items-center bg-accent font-display text-xl font-extrabold text-on-accent">logo</Sticker>
        <Sticker tilt="right" className="absolute bottom-10 right-10 grid h-28 w-40 place-items-center bg-surface font-display text-2xl font-extrabold">tee</Sticker>
        <Sticker shape="pill" className="absolute bottom-8 left-12 bg-success px-5 py-2 font-display font-extrabold text-on-success">pins</Sticker>
      </div>
    </section>
  );
}
