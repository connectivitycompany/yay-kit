"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  EmptyState,
  NumberInput,
} from "@yaykit/ui";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const start = [
  { id: "cats", name: "Holo cats", finish: "Holo", price: 6, qty: 2, color: "bg-primary" },
  { id: "suns", name: "Vinyl suns", finish: "Vinyl", price: 7, qty: 1, color: "bg-accent" },
  { id: "ferns", name: "Fern pack", finish: "Matte", price: 5, qty: 3, color: "bg-success" },
];

export default function CartBlock() {
  const [lines, setLines] = useState(start);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  return (
    <div className="flex w-full justify-center py-10">
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="paper" aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}>
            Cart {count ? <Badge variant="tomato">{count}</Badge> : null}
          </Button>
        </DrawerTrigger>
        <DrawerContent side="right" className="w-full max-w-md gap-0 p-0">
          <DrawerHeader className="border-b-2 border-dashed border-line p-5">
            <DrawerTitle>Your cart</DrawerTitle>
            <DrawerDescription>{count ? `${count} ${count === 1 ? "pack" : "packs"}` : "Nothing here yet"}</DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto p-5">
            {lines.length ? (
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {lines.map((l) => (
                  <li key={l.id} className="flex gap-3">
                    <span aria-hidden="true" className={`size-16 shrink-0 rounded-[12px] border-[3px] border-edge shadow-sticker ${l.color}`} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex justify-between gap-2">
                        <div>
                          <p className="m-0 font-display font-extrabold">{l.name}</p>
                          <p className="m-0 text-xs text-fg-muted">{l.finish}</p>
                        </div>
                        <p className="m-0 font-semibold tabular-nums">{money.format(l.price * l.qty)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <NumberInput aria-label={`Quantity of ${l.name}`} value={l.qty} min={1} max={99} className="w-32" onValueChange={(v) => v && setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, qty: v } : x)))} />
                        <Button variant="ghost" size="sm" onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}>Remove</Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Your cart is empty" description="Find a pack you love and stick it in here." actions={<Button variant="paper" onClick={() => setLines(start)}>Refill demo cart</Button>} />
            )}
          </div>
          {lines.length ? (
            <DrawerFooter className="flex-col gap-3 border-t-2 border-dashed border-line p-5 sm:flex-col sm:justify-start">
              <div className="flex justify-between font-display text-lg font-extrabold">
                <span>Subtotal</span>
                <span className="tabular-nums">{money.format(subtotal)}</span>
              </div>
              <Button size="lg">Checkout</Button>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
