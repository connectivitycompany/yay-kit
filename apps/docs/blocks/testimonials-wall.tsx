"use client";

import { Avatar, AvatarFallback, Masonry } from "@yaykit/ui";

const quotes = [
  ["Mariam K.", "Paper Cat Café", "Our café stickers are on every laptop in town.", "tomato"],
  ["Jonas W.", "Illustrator", "I sent a pencil sketch and got back something I'd frame. The white edge is so clean.", "mint"],
  ["Ana P.", "Holo Records", "2,000 a month, never a bad batch.", "sunny"],
  ["Dev R.", "Tiny Tomato", "The holo finish made our launch. People literally tilted them at the counter for minutes.", "sky"],
  ["Hana S.", "Moss Studio", "Fast, friendly, and the reprint promise is real.", "berry"],
  ["Gus M.", "Pixel Bakery", "We put one in every box. Customers send us photos of where they stuck them.", "tomato"],
] as const;

export default function TestimonialsWallBlock() {
  return (
    <section aria-labelledby="tw-title" className="flex w-full flex-col gap-8">
      <h2 id="tw-title" className="m-0 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">Wall of love</h2>
      <Masonry columns={{ minWidth: 240 }} gap={18}>
        {quotes.map(([name, role, q, tone], i) => (
          <figure key={name} className={`m-0 flex flex-col gap-4 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-5 shadow-sticker ${i % 3 === 1 ? "rotate-1" : i % 3 === 2 ? "-rotate-1" : ""}`}>
            <blockquote className="m-0 leading-relaxed">“{q}”</blockquote>
            <figcaption className="flex items-center gap-2.5">
              <Avatar size="sm"><AvatarFallback tone={tone}>{name[0]}</AvatarFallback></Avatar>
              <span className="text-sm"><span className="block font-bold">{name}</span><span className="text-fg-muted">{role}</span></span>
            </figcaption>
          </figure>
        ))}
      </Masonry>
    </section>
  );
}
