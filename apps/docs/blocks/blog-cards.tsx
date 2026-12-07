"use client";

import { Avatar, AvatarFallback, LinkBox, LinkOverlay, Tag } from "@yaykit/ui";

const posts = [
  { title: "Why every sticker deserves a white edge", tag: "Design", tone: "bg-primary text-on-primary", author: "MK", minutes: 4 },
  { title: "Drawing for die-cut: five things I wish I knew", tag: "Guide", tone: "bg-success text-on-success", author: "JW", minutes: 6 },
  { title: "Holo vs matte: which finish for which job?", tag: "Printing", tone: "bg-accent text-on-accent", author: "MK", minutes: 3 },
];

export default function BlogCardsBlock() {
  return (
    <section aria-labelledby="bc-title" className="flex w-full flex-col gap-8">
      <h2 id="bc-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">From the blog</h2>
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
        {posts.map((p, i) => (
          <li key={p.title}>
            <LinkBox className="flex h-full flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker transition-[translate,box-shadow] hover:-translate-y-1 hover:shadow-sticker-lift motion-reduce:hover:translate-y-0">
              <div className={`grid h-28 place-items-center font-display text-4xl font-extrabold ${p.tone}`}><span aria-hidden="true" className={i % 2 ? "rotate-3" : "-rotate-3"}>{p.tag}</span></div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <Tag size="sm" className="self-start">{p.tag}</Tag>
                <LinkOverlay href="#" className="font-display text-lg font-extrabold leading-tight">{p.title}</LinkOverlay>
                <span className="mt-auto flex items-center gap-2 text-sm text-fg-muted"><Avatar size="sm"><AvatarFallback tone="sunny">{p.author}</AvatarFallback></Avatar>{p.minutes} min read</span>
              </div>
            </LinkBox>
          </li>
        ))}
      </ul>
    </section>
  );
}
