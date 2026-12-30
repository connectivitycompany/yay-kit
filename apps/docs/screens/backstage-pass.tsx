"use client";

import { useState } from "react";
import { Button, Field, Input, Switch } from "@yaykit/ui";

/* A profile as a pass on a lanyard. Turn it over for the contact side. */
const start = { name: "Noor Haddad", job: "Lighting designer", city: "Rotterdam" };
const shows = [
  { name: "Paper Moons", role: "Lights", year: 2026 },
  { name: "The Long Interval", role: "Lights", year: 2025 },
  { name: "Seven Loud Chairs", role: "Follow spot", year: 2024 },
];
const contact = [["Email", "noor@example.com"], ["Phone", "010 555 0142"], ["Union", "Yes, stage crew"]] as const;

const BackstagePass = () => {
  const [who, setWho] = useState(start);
  const [free, setFree] = useState(true);
  const [back, setBack] = useState(false);
  const [editing, setEditing] = useState(false);
  const initials = who.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  const bars = [...`${who.name}${who.job}`.padEnd(28, "x")].slice(0, 28).map((c) => 1 + (c.charCodeAt(0) % 4));
  const side = "col-start-1 row-start-1 flex flex-col overflow-hidden rounded-[26px] [backface-visibility:hidden]";

  return (
    <div className="min-h-dvh overflow-x-clip bg-sunken px-5 pb-10 text-fg">
      <div className="mx-auto flex max-w-sm flex-col items-center gap-6">
        <h1 className="sr-only">{who.name || "Your"} profile</h1>
        <div className="flex w-full origin-top animate-[hang_1.8s_ease-out] flex-col items-center motion-reduce:animate-none">
          <span aria-hidden="true" className="h-20 w-9 bg-primary" />
          <span aria-hidden="true" className="relative z-10 -my-2 h-7 w-14 rounded-[8px] border-4 border-fg bg-surface" />
          <div className="grid w-full transition-transform duration-600 ease-in-out [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: `perspective(1200px) rotateY(${back ? 180 : 0}deg)` }}>
            <div className={`${side} bg-surface`} inert={back} aria-hidden={back}>
              <div className="flex aspect-[5/4] items-end justify-between bg-primary p-5 text-on-primary">
                <span aria-hidden="true" className="font-display text-[8.5rem] font-extrabold leading-[0.75] tracking-[-0.08em]">{initials}</span>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-5">
                <p className="m-0 font-display text-3xl font-extrabold leading-none tracking-[-0.04em] [overflow-wrap:anywhere]">{who.name || "No name yet"}</p>
                <p className="m-0 text-lg text-fg-muted [overflow-wrap:anywhere]">{[who.job, who.city].filter(Boolean).join(", ")}</p>
              </div>
              <p className={`m-0 px-5 py-3 font-display text-lg font-extrabold ${free ? "bg-success text-on-success" : "bg-fg text-canvas"}`}>{free ? "Free for new shows" : "Booked for now"}</p>
            </div>
            <div className={`${side} bg-accent text-on-accent [transform:rotateY(180deg)]`} inert={!back} aria-hidden={!back}>
              <dl className="m-0 flex flex-1 flex-col gap-4 p-5">
                {contact.map(([k, v]) => <div key={k}><dt className="text-sm">{k}</dt><dd className="m-0 font-display text-xl font-extrabold">{v}</dd></div>)}
              </dl>
              <div aria-hidden="true" className="flex h-24 items-stretch gap-[3px] bg-white p-5">
                {bars.map((w, i) => <span key={i} className="bg-black" style={{ flexGrow: w }} />)}
              </div>
            </div>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-3">
          <Button size="lg" className="px-4" onClick={() => setBack((b) => !b)}>Turn it over</Button>
          <Button size="lg" variant="paper" aria-expanded={editing} onClick={() => setEditing((e) => !e)}>{editing ? "Done" : "Edit"}</Button>
        </div>

        {editing ? (
          <form onSubmit={(e) => { e.preventDefault(); setEditing(false); }} className="flex w-full flex-col gap-4">
            <Field label="Name"><Input value={who.name} maxLength={32} onChange={(e) => setWho({ ...who, name: e.target.value })} /></Field>
            <Field label="Job"><Input value={who.job} maxLength={40} onChange={(e) => setWho({ ...who, job: e.target.value })} /></Field>
            <Field label="City"><Input value={who.city} maxLength={30} onChange={(e) => setWho({ ...who, city: e.target.value })} /></Field>
            <label className="flex items-center justify-between gap-4 font-semibold">Free for new shows <Switch checked={free} onCheckedChange={setFree} /></label>
          </form>
        ) : (
          <section aria-labelledby="shows" className="w-full">
            <h2 id="shows" className="m-0 mb-2 font-display text-xl font-extrabold">Shows</h2>
            <ul className="m-0 list-none p-0">
              {shows.map((s) => <li key={s.name} className="flex items-baseline justify-between gap-3 border-t-2 border-line py-3"><span><span className="font-semibold">{s.name}</span> <span className="text-fg-muted">{s.role}</span></span><span className="tabular-nums text-fg-muted">{s.year}</span></li>)}
            </ul>
          </section>
        )}
      </div>
      <style>{"@keyframes hang{0%{transform:rotate(-7deg)}30%{transform:rotate(4deg)}60%{transform:rotate(-2deg)}85%{transform:rotate(.8deg)}}"}</style>
    </div>
  );
};

export default BackstagePass;
