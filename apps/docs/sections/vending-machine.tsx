"use client";

import { useRef, useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* A small shop as a vending machine. Press a code and it drops. */
const goods = [
  { code: "A1", name: "Brass pen", price: 24, art: "M20 6h8v28l-4 8-4-8Z" },
  { code: "A2", name: "Pocket book", price: 9, art: "M12 8h24v32H12ZM18 8v32" },
  { code: "A3", name: "Eraser", price: 3, art: "M10 18 30 10l8 14-20 10Z" },
  { code: "B1", name: "Paper clips", price: 4, art: "M30 14v18a6 6 0 0 1-12 0V14a4 4 0 0 1 8 0v16" },
  { code: "B2", name: "Good scissors", price: 31, art: "M14 8l14 24M34 8 20 32M18 36a4 4 0 1 1-6-2M30 36a4 4 0 1 0 6-2" },
  { code: "B3", name: "Sharpener", price: 7, art: "M10 14h28l-6 20H16ZM20 18h8" },
];
const money = (n: number) => `€${n}`;

const VendingMachine = () => {
  const [typed, setTyped] = useState("");
  const [drop, setDrop] = useState<{ code: string; n: number } | null>(null);
  const [bag, setBag] = useState<string[]>([]);
  const times = useRef(0);
  const got = goods.find((g) => g.code === drop?.code);
  const total = bag.reduce((n, c) => n + goods.find((g) => g.code === c)!.price, 0);
  const buy = (code: string) => {
    setTyped(code);
    setDrop({ code, n: ++times.current });
    setBag((b) => [...b, code]);
  };
  const press = (key: string) => {
    const next = /[AB]/.test(key) ? key : typed.length === 1 ? typed + key : typed;
    if (next.length === 2 && next !== typed) buy(next);
    else setTyped(next);
  };
  return (
    <section className="overflow-hidden bg-canvas px-4 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
        <div className="rounded-[30px] bg-primary p-4 text-on-primary shadow-sticker-lift sm:p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_8.5rem]">
            <ul className="m-0 grid list-none grid-cols-3 gap-x-2 gap-y-4 rounded-[18px] bg-surface p-3 text-fg sm:p-4">
              {goods.map((g) => (
                <li key={g.code}>
                  <button type="button" onClick={() => buy(g.code)} aria-label={`${g.code}, ${g.name}, ${money(g.price)}`} className="flex w-full flex-col items-center gap-1 rounded-[12px] py-2 outline-none hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus transition-colors">
                    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-16 text-primary" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"><path d={g.art} /></svg>
                    <span aria-hidden="true" className="h-1.5 w-full bg-line" />
                    <span className="text-center text-sm font-semibold leading-tight">{g.name}</span>
                    <span className="text-sm text-fg-muted"><strong className="text-fg">{g.code}</strong> {money(g.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-3">
              <p role="status" className="m-0 grid min-h-14 place-items-center rounded-[12px] bg-fg px-2 text-center font-mono font-bold text-canvas">{typed.length === 2 ? `${typed} Thanks` : typed || "Press a code"}</p>
              <div role="group" aria-label="Keypad" className="grid grid-cols-5 gap-2 sm:grid-cols-2">
                {["A", "B", "1", "2", "3"].map((k) => <button key={k} type="button" onClick={() => press(k)} className="h-12 rounded-[10px] bg-surface font-display text-xl font-extrabold text-fg outline-none active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-on-primary">{k}</button>)}
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="mt-4 grid h-20 place-items-center overflow-hidden rounded-[14px] bg-fg">
            {got ? <svg key={drop!.n} viewBox="0 0 48 48" className="h-14 rotate-[72deg] text-accent transition-[translate,rotate] duration-500 ease-pop starting:-translate-y-24 starting:rotate-0 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"><path d={got.art} /></svg> : null}
          </div>
        </div>
        <div className="flex flex-col items-start gap-6">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Six good things for a desk</h2>
          <p className="m-0 max-w-[34ch] text-xl text-fg-muted">We stock what we&apos;d replace the same day if we lost it. Nothing else.</p>
          <p aria-live="polite" className={cn("m-0 text-xl", !bag.length && "text-fg-muted")}>{bag.length ? <><strong>{bag.length} in the tray,</strong> {money(total)}</> : "Your tray is empty."}</p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" disabled={!bag.length}>Pay {bag.length ? money(total) : ""}</Button>
            {bag.length ? <Button size="lg" variant="ghost" onClick={() => { setBag([]); setTyped(""); setDrop(null); }}>Put it all back</Button> : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default VendingMachine;
