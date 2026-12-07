"use client";

import { Avatar, AvatarFallback, Rating } from "@yaykit/ui";

export default function TestimonialQuoteBlock() {
  return (
    <figure className="mx-auto m-0 flex w-full max-w-3xl flex-col items-center gap-6 text-center">
      <Rating value={5} readOnly />
      <blockquote className="m-0 font-display text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold leading-tight tracking-[-0.03em] text-balance">
        “We tried four printers. Sticker Studio is the only one whose stickers people actually keep.”
      </blockquote>
      <figcaption className="flex items-center gap-3">
        <Avatar size="lg"><AvatarFallback tone="tomato">MK</AvatarFallback></Avatar>
        <span className="text-start"><span className="block font-display text-lg font-extrabold">Mariam K.</span><span className="text-fg-muted">Owner, Paper Cat Café</span></span>
      </figcaption>
    </figure>
  );
}
