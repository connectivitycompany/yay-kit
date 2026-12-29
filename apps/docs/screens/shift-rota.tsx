"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* A week's rota as punch cards. Tap a square: off, early, late, off again. */
type Shift = "" | "E" | "L";
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const need = { E: 2, L: 2 };
const words: Record<Shift, string> = { "": "off", E: "early", L: "late" };
const looks: Record<Shift, string> = { "": "bg-canvas text-fg-muted", E: "bg-accent text-on-accent", L: "bg-primary text-on-primary" };
const first: { name: string; max: number; week: Shift[] }[] = [
  { name: "Freya", max: 5, week: ["E", "E", "E", "", "L", "L", ""] },
  { name: "Kofi", max: 5, week: ["L", "L", "", "E", "E", "", "L"] },
  { name: "Nadia", max: 4, week: ["E", "", "L", "L", "", "E", ""] },
  { name: "Mateo", max: 5, week: ["L", "L", "L", "", "L", "E", "E"] },
  { name: "Yuki", max: 3, week: ["", "E", "", "E", "E", "", ""] },
];

const ShiftRota = () => {
  const [team, setTeam] = useState(first);
  const [sent, setSent] = useState(false);
  const turn = (who: number, day: number) => {
    setSent(false);
    setTeam((all) => all.map((p, i) => (i === who ? { ...p, week: p.week.map((s, d) => (d === day ? (s === "" ? "E" : s === "E" ? "L" : "") : s)) } : p)));
  };
  const short = days.flatMap((d, i) => (["E", "L"] as const).map((s) => ({ d, s, gap: need[s] - team.filter((p) => p.week[i] === s).length }))).filter((x) => x.gap > 0);
  const gaps = short.reduce((n, x) => n + x.gap, 0);
  const over = team.filter((p) => p.week.filter(Boolean).length > p.max);
  return (
    <div className="min-h-dvh bg-canvas px-5 py-8 text-fg sm:px-10 lg:py-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex max-w-xl flex-col gap-2">
            <h1 className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.045em] sm:text-6xl">{gaps ? `${gaps} ${gaps === 1 ? "shift" : "shifts"} to fill` : "Everyone's covered"}</h1>
            <p role="status" className="m-0 text-fg-muted">{sent ? "Sent. The team will see it on their phones." : over.length ? `${over.map((p) => p.name).join(" and ")} asked for fewer days than this.` : "Each day needs two early and two late."}</p>
          </div>
          <Button size="lg" disabled={gaps > 0 || sent} onClick={() => setSent(true)}>{sent ? "Sent" : "Send to the team"}</Button>
        </header>
        <div role="region" aria-label="Rota for the week" tabIndex={0} className="-mx-5 overflow-x-auto px-5 pb-3 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus sm:mx-0 sm:px-0">
          <table className="w-full min-w-[42rem] border-separate border-spacing-0">
            <thead>
              <tr>
                <th scope="col" className="w-36 text-start"><span className="sr-only">Person</span></th>
                {days.map((d) => <th key={d} scope="col" className="pb-2 font-display text-lg font-extrabold">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              {team.map((p, who) => {
                const worked = p.week.filter(Boolean).length;
                return (
                  <tr key={p.name}>
                    <th scope="row" className="rounded-s-[16px] border-y-4 border-canvas bg-sunken px-4 py-3 text-start">
                      <span className="block font-display text-lg font-extrabold leading-tight">{p.name}</span>
                      <span className={`text-sm font-normal ${worked > p.max ? "rounded-pill bg-accent px-2 text-on-accent" : "text-fg-muted"}`}>{worked} of {p.max} days</span>
                    </th>
                    {p.week.map((s, day) => (
                      <td key={day} className="border-y-4 border-canvas bg-sunken p-1.5 last:rounded-e-[16px] last:pe-3">
                        <button type="button" aria-label={`${p.name}, ${days[day]}: ${words[s]}`} onClick={() => turn(who, day)} className={`grid h-14 w-full cursor-pointer place-items-center rounded-[10px] font-semibold outline-none transition-[background-color,scale] duration-300 active:scale-95 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none ${looks[s]}`}>
                          {s === "" ? <span aria-hidden="true" className="size-2 rounded-full bg-fg/35" /> : s === "E" ? "Early" : "Late"}
                        </button>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="px-4 pt-3 text-start font-semibold">Still missing</th>
                {days.map((d) => {
                  const list = short.filter((x) => x.d === d);
                  return <td key={d} className="px-1 pt-3 text-center align-top text-sm">{list.length ? list.map((x) => <span key={x.s} className="block font-semibold">{x.gap} {words[x.s]}</span>) : <span className="text-fg-muted">None</span>}</td>;
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ShiftRota;
