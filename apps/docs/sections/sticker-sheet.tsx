"use client";

import { useState } from "react";
import { AnimatedIcon, type AnimatedIconName } from "@yaykit/ui";

/* Features as a sticker sheet. Peel one off and it lands on the page beside it. */
const features: { id: string; icon: AnimatedIconName; name: string; title: string; body: string; tone: string }[] = [
  { id: "ship", icon: "send", name: "Shipping", title: "Labels print themselves", body: "Pick a box size once. After that every order comes out of the printer with its label, customs form and tracking link.", tone: "bg-primary text-on-primary" },
  { id: "stock", icon: "cart", name: "Stock", title: "Never sell what you don't have", body: "Counts go down as orders come in, in every shop you sell from. You get a nudge when something is nearly gone.", tone: "bg-accent text-on-accent" },
  { id: "gift", icon: "gift", name: "Gifts", title: "A note in every parcel", body: "Buyers write a message at checkout. It prints on a card the same size as your label roll.", tone: "bg-success text-on-success" },
  { id: "care", icon: "heart", name: "Returns", title: "Returns without the emails", body: "A customer scans the code, picks a reason and drops the parcel off. The refund goes out when you scan it back in.", tone: "bg-success text-on-success" },
  { id: "tax", icon: "lock", name: "Tax", title: "The right tax, everywhere", body: "Rates for 48 countries, worked out at checkout and added up for you at the end of each quarter.", tone: "bg-primary text-on-primary" },
  { id: "news", icon: "bell", name: "News", title: "Only the news that matters", body: "One message in the morning: what sold, what's late and what needs packing first.", tone: "bg-accent text-on-accent" },
];

const StickerSheet = () => {
  const [peeled, setPeeled] = useState<string | null>(null);
  const now = features.find((f) => f.id === peeled);
  return (
    <section className="grid items-center gap-12 bg-canvas px-5 py-20 text-fg sm:px-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:px-20">
      <ul className="m-0 grid list-none grid-cols-2 gap-3 rounded-[28px] border-2 border-line bg-surface p-4 sm:grid-cols-3 sm:gap-5 sm:p-7">
        {features.map((f) => (
          <li key={f.id} className="grid rounded-[24px] border-2 border-dashed border-line">
            <button
              type="button"
              aria-pressed={peeled === f.id}
              onClick={() => setPeeled(peeled === f.id ? null : f.id)}
              data-icon-host=""
              className={`m-1 flex aspect-square flex-col items-center justify-center gap-2 rounded-[18px] font-display font-bold outline-none transition-[opacity,rotate,scale] duration-300 ease-pop hover:-rotate-3 aria-pressed:scale-110 aria-pressed:rotate-6 aria-pressed:opacity-0 focus-visible:opacity-100 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus motion-reduce:transition-none motion-reduce:hover:rotate-0 ${f.tone}`}
            >
              <AnimatedIcon name={f.icon} className="size-9" />
              {f.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-6">
        <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Six jobs you can hand over</h2>
        <div className="min-h-56" aria-live="polite">
          {now ? (
            <div key={now.id} className="flex flex-col gap-4">
              <span className={`inline-flex -rotate-3 items-center gap-2 self-start rounded-[16px] border-(length:--yay-edge-width) border-edge px-4 py-2 font-display font-bold shadow-sticker ${now.tone}`}>
                <AnimatedIcon name={now.icon} className="size-6" />{now.name}
              </span>
              <h3 className="m-0 font-display text-2xl font-extrabold">{now.title}</h3>
              <p className="m-0 max-w-[42ch] text-lg text-fg-muted">{now.body}</p>
            </div>
          ) : (
            <p className="m-0 max-w-[36ch] text-lg text-fg-muted">Running a small shop is mostly small chores. Peel one off the sheet to see who does it now.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default StickerSheet;
