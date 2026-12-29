"use client";

import { useState } from "react";
import { SplitFlap, cn } from "@yaykit/ui";

/* Your numbers against the old way, on the board at the end of the pitch. */
const rounds = [
  { name: "First half", minute: "45:00", rows: [["Orders packed", "318", "96"], ["Parcels lost", "0", "7"], ["Coffee breaks", "3", "1"]] },
  { name: "Full time", minute: "90:00", rows: [["Orders packed", "702", "188"], ["Parcels lost", "1", "19"], ["Coffee breaks", "6", "1"]] },
] as const;

const Scoreboard = () => {
  const [at, setAt] = useState(0);
  const r = rounds[at]!;
  return (
    <section className="overflow-hidden bg-[#1c4a37] bg-[repeating-linear-gradient(90deg,#1c4a37_0_7rem,#205340_7rem_14rem)] px-5 py-20 text-[#fbf7ea] sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-12">
        <h2 className="m-0 max-w-[16ch] text-center font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">It wasn&apos;t a close game</h2>
        <div className="w-full rounded-[20px] bg-[#14171a] p-4 shadow-[0_22px_40px_-14px_rgb(0_0_0/0.6)] [--yay-color-canvas:#14171a] [--yay-color-fg:#fff3c4] sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#fbf7ea]/20 pb-5">
            <SplitFlap text={r.minute} announce={false} className="text-2xl sm:text-4xl" />
            <div role="group" aria-label="Which half" className="flex gap-1 rounded-full bg-[#fbf7ea]/10 p-1">
              {rounds.map((x, i) => <button key={x.name} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={cn("min-h-11 whitespace-nowrap rounded-full px-4 font-semibold outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-[#fff3c4] sm:px-5", at === i ? "bg-[#fff3c4] text-[#14171a]" : "hover:bg-[#fbf7ea]/12")}>{x.name}</button>)}
            </div>
          </div>
          <table className="w-full border-collapse">
            <caption className="sr-only">{r.name}, with us and the old way</caption>
            <thead><tr className="text-sm sm:text-lg"><td /><th scope="col" className="pt-6 text-end font-semibold">With us</th><th scope="col" className="pt-6 text-end font-semibold">Old way</th></tr></thead>
            <tbody>
              {r.rows.map(([what, us, them]) => (
                <tr key={what}>
                  <th scope="row" className="py-3 pe-2 text-start text-base font-semibold sm:py-4 sm:text-2xl">{what}</th>
                  {[us, them].map((n, k) => <td key={k} className="py-3 ps-3 text-end sm:py-4"><SplitFlap text={n} length={3} align="end" announce={false} className={cn("text-[clamp(1.3rem,5.4vw,3.5rem)]", k === 1 && "opacity-70")} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 max-w-[44ch] text-center text-lg">One warehouse in Gdańsk, one Saturday before Christmas, counted by the people who worked it.</p>
      </div>
    </section>
  );
};

export default Scoreboard;
