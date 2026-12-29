"use client";

import { useState } from "react";
import { Button, RollingNumber } from "@yaykit/ui";

/* A savings goal as a jar of coins. One coin is $10, and 36 of them fill it. */
const goal = { name: "Four days in Lisbon", coin: 10, coins: 36 };
const drops = [1, 2, 5];
const usd = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;

const CoinJar = () => {
  const [coins, setCoins] = useState(17);
  const add = (n: number) => setCoins((c) => Math.max(0, Math.min(goal.coins, c + n)));
  const left = (goal.coins - coins) * goal.coin;
  return (
    <div className="min-h-dvh bg-canvas px-5 py-8 text-fg sm:py-12">
      <div className="mx-auto flex max-w-sm flex-col gap-7">
        <header className="flex flex-col gap-1 text-center">
          <h1 className="m-0 font-display text-xl font-extrabold">{goal.name}</h1>
          <p className="m-0 flex justify-center font-display text-7xl font-extrabold tracking-[-0.05em]"><RollingNumber value={coins * goal.coin} format={usd} /></p>
          <p className="m-0 text-fg-muted" role="status">{left ? `$${left} to go` : "The jar is full. Book the flight."}</p>
        </header>

        <div aria-hidden="true" className="mx-auto mt-5 flex w-64 flex-col items-center">
          <span className={`h-7 w-44 rounded-t-[10px] bg-accent transition-[translate,rotate] duration-500 ease-pop motion-reduce:transition-none ${left ? "-translate-y-6" : ""}`} style={{ rotate: left ? "-9deg" : "0deg" }} />
          <span className="h-5 w-48 rounded-[8px] border-3 border-fg/25 bg-surface" />
          <div className="relative h-72 w-full overflow-hidden rounded-b-[44px] rounded-t-[36px] border-3 border-fg/25 bg-surface">
            {Array.from({ length: goal.coins }, (_, i) => {
              const row = Math.floor(i / 6);
              const inside = i < coins;
              return (
                <span
                  key={i}
                  className="absolute grid size-11 place-items-center rounded-full border-3 border-on-primary/40 bg-primary font-display text-sm font-extrabold text-on-primary transition-transform ease-[cubic-bezier(0.5,0,0.8,1)] motion-reduce:transition-none"
                  style={{ left: 7 + (i % 6) * 39 + (row % 2 ? 5 : 0), bottom: 8 + row * 40 + ((i * 7) % 5), transform: inside ? "none" : "translateY(-340px)", transitionDuration: `${380 + (i % 3) * 60}ms`, transitionDelay: inside ? `${(i % 5) * 45}ms` : "0ms" }}
                >
                  {goal.coin}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-3">
            {drops.map((n) => (
              <Button key={n} size="lg" className="px-0" disabled={!left} onClick={() => add(n)}><span className="sr-only">Drop in </span>${n * goal.coin}</Button>
            ))}
          </div>
          <Button variant="ghost" disabled={!coins} onClick={() => add(-1)}>Take ${goal.coin} back out</Button>
        </div>
      </div>
    </div>
  );
};

export default CoinJar;
