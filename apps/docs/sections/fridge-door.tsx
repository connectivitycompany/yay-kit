"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@yaykit/ui";

/* Customer words as notes on a fridge. Press one to bring it to the front. */
const notes = [
  { name: "Mina Park", job: "Runs a flower stall", text: "I put the sticker on my van. Two people asked for my number at a red light.", tone: "bg-accent text-on-accent", spot: "lg:left-[2%] lg:top-[4%] lg:-rotate-3" },
  { name: "Theo Brandt", job: "Drummer", text: "Survived four festivals and one drummer.", tone: "bg-surface text-fg", spot: "lg:left-[33%] lg:top-0 lg:rotate-2" },
  { name: "Ada Okoye", job: "Teaches year three", text: "Thirty children agreed on something. I have never seen that before and I don't expect to again.", tone: "bg-success text-on-success", spot: "lg:left-[65%] lg:top-[2%] lg:-rotate-1" },
  { name: "Luis Ferrer", job: "Bike mechanic", text: "Grease comes off. The sticker doesn't.", tone: "bg-surface text-fg", spot: "lg:left-[4%] lg:top-[56%] lg:rotate-3" },
  { name: "Hana Sato", job: "Potter", text: "They called me because my file was blurry, instead of just printing it blurry.", tone: "bg-primary text-on-primary", spot: "lg:left-[34%] lg:top-[44%] lg:-rotate-2" },
  { name: "Joan Whitlock", job: "Makes hot sauce", text: "Fridge, steam, oily fingers. Labels still look new.", tone: "bg-surface text-fg", spot: "lg:left-[67%] lg:top-[60%] lg:rotate-1" },
];

const FridgeDoor = () => {
  const [order, setOrder] = useState<number[]>(notes.map((_, i) => i));
  return (
    <section className="bg-sunken px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <h2 className="m-0 max-w-[12em] font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Stuck to our fridge</h2>
        <ul className="relative m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:block lg:h-[39rem]">
          {notes.map((n, i) => (
            <li key={n.name} className={`flex lg:absolute lg:w-[21rem] ${n.spot}`} style={{ zIndex: order.indexOf(i) }}>
              <button
                type="button"
                onClick={() => setOrder((o) => [...o.filter((x) => x !== i), i])}
                className={`flex w-full flex-col justify-between gap-6 rounded-[6px] p-6 text-start shadow-sticker outline-none transition-[scale,box-shadow] duration-300 ease-settle hover:shadow-sticker-lift active:scale-[1.03] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus motion-reduce:transition-none ${n.tone}`}
              >
                <span className="font-display text-2xl font-bold leading-tight tracking-[-0.02em]">{n.text}</span>
                <span className="flex items-center gap-3">
                  <Avatar aria-hidden="true"><AvatarFallback>{n.name.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                  <span className="text-sm"><strong className="block">{n.name}</strong>{n.job}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default FridgeDoor;
