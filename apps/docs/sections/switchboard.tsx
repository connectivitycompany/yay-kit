"use client";

import { useState } from "react";
import { Switch } from "@yaykit/ui";

/* Features as light switches. Each one lights a room in the house. */
const rooms = [
  { name: "Bookings", body: "Guests pick a night and pay the deposit. Your calendar fills itself in.", x: 30, y: 84 },
  { name: "Door codes", body: "Everyone gets their own code, and it stops working at checkout.", x: 108, y: 84 },
  { name: "Cleaning", body: "The cleaner's phone buzzes the minute a guest leaves.", x: 30, y: 150 },
  { name: "Messages", body: "Where's the kettle? Answered once, then answered for you.", x: 108, y: 150 },
];

const Switchboard = () => {
  const [on, setOn] = useState([true, false, false, false]);
  const lit = on.filter(Boolean).length;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-8">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Turn on only what you need</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {rooms.map((r, i) => (
              <li key={r.name} className="border-b-2 border-dashed border-line last:border-0">
                <label className="flex cursor-pointer items-center gap-5 py-5">
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="font-display text-xl font-extrabold">{r.name}</span>
                    <span className="text-lg text-fg-muted">{r.body}</span>
                  </span>
                  <Switch checked={on[i]} onCheckedChange={(v) => setOn(on.map((x, k) => (k === i ? v : x)))} />
                </label>
              </li>
            ))}
          </ul>
        </div>
        <figure className="m-0 flex flex-col items-center gap-5 rounded-[32px] bg-[#1c2036] px-6 pt-10 text-white">
          <svg aria-hidden="true" viewBox="0 0 200 226" className="w-full max-w-sm">
            <circle cx="168" cy="26" r="11" fill="#f2ecd3" />
            <path d="M10 76 100 14l90 62Z" fill="#48507d" />
            <path d="M144 26h16v26l-16-11Z" fill="#48507d" />
            <path d="M20 74h160v152H20Z" fill="#323961" />
            {rooms.map((r, i) => (
              <g key={r.name}>
                <rect x={r.x} y={r.y} width="62" height="50" rx="5" fill={on[i] ? "#ffd76a" : "#20253f"} style={{ transition: "fill 250ms" }} />
                <path d={`M${r.x + 31} ${r.y}v50M${r.x} ${r.y + 25}h62`} stroke="#323961" strokeWidth="4" />
              </g>
            ))}
            <path d="M88 226v-14h24v14Z" fill="#20253f" />
          </svg>
          <figcaption role="status" className="-mt-5 w-full bg-[#1c2036] py-6 text-center font-semibold">{lit === 0 ? "Nobody home" : lit === rooms.length ? "The whole house is running" : `${lit} of ${rooms.length} rooms lit`}</figcaption>
        </figure>
      </div>
    </section>
  );
};

export default Switchboard;
