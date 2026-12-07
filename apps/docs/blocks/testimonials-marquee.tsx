"use client";

import { ScrollMarquee } from "@yaykit/ui";

const quotes = ["“Best stickers I've ever ordered.”", "“The holo is unreal.”", "“Shipped in two days!”", "“Reprinted for free, no questions.”", "“My kids fight over them.”", "“Our merch table sold out.”"];

export default function TestimonialsMarqueeBlock() {
  return (
    <section aria-labelledby="tm-title" className="flex w-full flex-col gap-6">
      <h2 id="tm-title" className="m-0 text-center font-display text-3xl font-extrabold tracking-[-0.03em]">People are saying</h2>
      <ScrollMarquee label="What customers say">
        {quotes.map((q, i) => (
          <span key={q} className={`whitespace-nowrap rounded-card border-[3px] border-[#fff] px-5 py-3 font-display text-lg font-extrabold shadow-sticker ${["bg-surface", "bg-accent text-on-accent", "bg-success text-on-success"][i % 3]}`}>{q}</span>
        ))}
      </ScrollMarquee>
    </section>
  );
}
