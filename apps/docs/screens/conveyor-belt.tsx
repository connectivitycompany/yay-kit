"use client";

import { useEffect, useState } from "react";
import { Button, QuantityStepper, RollingNumber } from "@yaykit/ui";

/* A checkout as the belt in a shop. Paying sends everything past the scanner. Prices are in cents. */
const goods = [
  { id: "oranges", name: "Oranges, a bag", price: 420, picture: <><circle cx="22" cy="38" r="15" /><circle cx="44" cy="40" r="14" /><circle cx="33" cy="20" r="14" /></> },
  { id: "bread", name: "Rye loaf", price: 550, picture: <path d="M6 52V30C6 14 58 14 58 30v22Z" /> },
  { id: "soap", name: "Olive soap", price: 380, picture: <rect x="6" y="24" width="52" height="28" rx="12" /> },
];
const delivery = 300;
const money = { style: "currency", currency: "EUR" } as const;
const euros = (cents: number) => (cents / 100).toLocaleString("en", money);

const ConveyorBelt = () => {
  const [count, setCount] = useState<Record<string, number>>({ oranges: 1, bread: 1, soap: 2 });
  const [scanned, setScanned] = useState<number | null>(null);
  const basket = goods.filter((g) => count[g.id]);
  const paid = scanned !== null && scanned >= basket.length;
  const total = basket.reduce((sum, g) => sum + g.price * count[g.id]!, 0) + (basket.length ? delivery : 0);
  const shown = scanned === null || paid ? total : basket.slice(0, scanned).reduce((sum, g) => sum + g.price * count[g.id]!, 0);

  useEffect(() => {
    if (scanned === null || paid) return;
    const t = setTimeout(() => setScanned(scanned + 1), 650);
    return () => clearTimeout(t);
  }, [scanned, paid]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-fg">
      <header className="mx-auto w-full max-w-md px-5 pb-6 pt-7">
        <h1 className="m-0 text-lg font-semibold text-fg-muted">{paid ? "Paid. Thank you." : scanned !== null ? "Scanning" : "To pay"}</h1>
        <p className="m-0 font-display text-7xl font-extrabold leading-none"><RollingNumber value={shown / 100} format={money} /></p>
      </header>

      <div aria-hidden="true" className="relative h-44 overflow-hidden bg-sunken">
        <div className="absolute inset-x-0 bottom-0 h-14 bg-fg" />
        <div className={`absolute -inset-x-16 bottom-5 h-4 bg-[repeating-linear-gradient(90deg,var(--yay-color-canvas)_0_18px,transparent_18px_64px)] opacity-45 ${scanned !== null && !paid ? "animate-[belt_500ms_linear_infinite] motion-reduce:animate-none" : ""}`} />
        <div className="absolute inset-y-0 left-1/2 w-full max-w-md -translate-x-1/2">
          {basket.map((g, i) => {
            const step = i - (scanned ?? 0);
            return (
              <div key={g.id} className="absolute bottom-14 flex w-24 flex-col items-center transition-[transform,opacity] duration-500 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(${28 + step * 118}px)`, opacity: step < 0 ? 0 : 1 }}>
                {count[g.id]! > 1 ? <span className="mb-1 rounded-pill bg-primary px-2 font-display text-sm font-extrabold text-on-primary">{count[g.id]}</span> : null}
                <svg viewBox="0 0 64 54" className={`w-22 ${["fill-accent", "fill-primary", "fill-success"][goods.indexOf(g) % 3]}`}>{g.picture}</svg>
              </div>
            );
          })}
          <div className={`absolute bottom-14 left-4 top-0 w-1 bg-danger ${scanned !== null && !paid ? "" : "opacity-30"}`} />
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-6">
        <ul className="m-0 flex list-none flex-col p-0">
          {(scanned === null ? goods : basket).map((g) => (
            <li key={g.id} className="flex min-h-16 items-center justify-between gap-3 border-b-2 border-line py-2.5">
              <span className={count[g.id] ? "" : "text-fg-muted"}><span className="font-semibold">{g.name}</span><br /><span className="text-sm text-fg-muted">{euros(g.price)}</span></span>
              {scanned === null ? <QuantityStepper value={count[g.id]!} min={0} max={9} label={g.name} onValueChange={(n) => setCount({ ...count, [g.id]: n })} /> : <span className="tabular-nums">{count[g.id]} × {euros(g.price)}</span>}
            </li>
          ))}
          <li className="flex items-center justify-between py-4"><span>Delivery tomorrow, 9 to 12</span><span className="tabular-nums">{basket.length ? euros(delivery) : "–"}</span></li>
        </ul>
        <p role="status" className="sr-only">{paid ? `Paid ${euros(total)}` : ""}</p>
        <Button size="lg" className="mt-auto w-full" disabled={!basket.length || (scanned !== null && !paid)} onClick={() => setScanned(paid ? null : 0)}>{paid ? "Start again" : scanned !== null ? "One moment" : basket.length ? `Pay ${euros(total)}` : "Nothing on the belt"}</Button>
      </div>
      <style>{"@keyframes belt{to{transform:translateX(-64px)}}"}</style>
    </div>
  );
};

export default ConveyorBelt;
