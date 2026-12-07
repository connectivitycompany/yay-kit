"use client";

import { Avatar, AvatarFallback, Badge } from "@yaykit/ui";

const quotes = [
  { quote: "Our café stickers are on every laptop in town now. The holo ones sold out in a week.", name: "Mariam K.", role: "Paper Cat Café", tone: "tomato" as const },
  { quote: "I sent a pencil sketch and got back something I'd frame. The white edge is so clean.", name: "Jonas W.", role: "Illustrator", tone: "mint" as const },
  { quote: "We order 2,000 a month for our shop. Never once had a bad batch.", name: "Ana P.", role: "Holo Records", tone: "sunny" as const },
];

export default function TestimonialsBlock() {
  return (
    <section aria-labelledby="love-title" className="flex w-full flex-col gap-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="mint" tilt="right">Kind words</Badge>
        <h2 id="love-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Stuck on us</h2>
      </div>
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
        {quotes.map((t, i) => (
          <li key={t.name}>
            <figure className={`m-0 flex h-full flex-col gap-5 rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-6 shadow-sticker ${i === 1 ? "md:rotate-1" : i === 2 ? "md:-rotate-1" : ""}`}>
              <blockquote className="m-0 flex-1 text-lg leading-relaxed">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3">
                <Avatar><AvatarFallback tone={t.tone}>{t.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                <span className="flex flex-col">
                  <span className="font-display font-extrabold">{t.name}</span>
                  <span className="text-sm text-fg-muted">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
