"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Badge,
  BottomSheet,
  BottomSheetContent,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  ItemOptions,
  toast,
} from "@yaykit/ui";
import { useCart } from "./_lib/cart";
import { BASE, cafe, money } from "./_lib/config";
import { allItems, categories, type MenuItem } from "./_lib/menu";

const tagLabel = { vegan: "🌱 Vegan", spicy: "🌶 Spicy", new: "New", "gluten-free": "Gluten-free" } as const;

const ItemArt = ({ item, big }: { item: MenuItem; big?: boolean }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center bg-gradient-to-br ${item.tint} ${big ? "h-44 w-full text-7xl" : "size-20 rounded-[calc(16px*var(--yay-radius-scale,1))] text-4xl"}`}>
    {item.emoji}
  </span>
);

const Menu = () => {
  const cart = useCart();
  const router = useRouter();
  const [open, setOpen] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const summary = (item: MenuItem, sel: Record<string, string[]>) =>
    (item.groups ?? []).flatMap((g) => (sel[g.id] ?? []).map((id) => g.choices.find((c) => c.id === id)?.label ?? "")).filter(Boolean).join(", ");

  return (
    <main className="mx-auto flex max-w-2xl flex-col pb-28">
      <header className="flex flex-col gap-1 px-4 pb-4 pt-8 sm:px-6">
        <p className="m-0 text-sm font-semibold text-fg-muted">Table {cafe.table}</p>
        <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.03em]">{cafe.name}</h1>
        <p className="m-0 text-fg-muted">Order from your phone — we'll bring it to your table.</p>
        {cart.order ? (
          <a href={`${BASE}/order`} className="mt-2 self-start text-sm font-semibold underline decoration-primary decoration-2 underline-offset-4">
            Track order {cart.order.id} →
          </a>
        ) : null}
      </header>

      <nav aria-label="Menu sections" className="sticky top-0 z-20 flex gap-2 overflow-x-auto border-b-2 border-dashed border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:px-6">
        {categories.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="shrink-0 rounded-pill border-2 border-line bg-surface px-4 py-1.5 text-sm font-semibold outline-none hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus transition-colors">
            {c.name}
          </a>
        ))}
      </nav>

      {categories.map((c) => (
        <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`} className="scroll-mt-16 px-4 pt-6 sm:px-6">
          <h2 id={`${c.id}-h`} className="m-0 mb-3 font-display text-2xl font-extrabold">{c.name}</h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {c.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={item.soldOut}
                  onClick={() => setOpen(item)}
                  className="flex w-full items-center gap-4 rounded-card border-2 border-line bg-surface p-3 text-start outline-none transition-colors hover:border-fg-muted/60 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <ItemArt item={item} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-extrabold leading-tight">{item.name}</span>
                      {item.tags?.map((t) => <Badge key={t} variant={t === "new" ? "tomato" : "paper"}>{tagLabel[t]}</Badge>)}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-sm text-fg-muted">{item.description}</span>
                    <span className="mt-1 block font-semibold tabular-nums">{item.soldOut ? "Sold out today" : money.format(item.price)}</span>
                  </span>
                  {item.soldOut ? null : <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xl font-bold text-on-primary">+</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <BottomSheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        {open ? (
          <BottomSheetContent title={open.name} description={open.description} snapPoints={[0.85, 0.95]}>
            <ItemOptions
              name={open.name}
              showHeading={false}
              basePrice={open.price}
              groups={open.groups}
              defaultSelections={open.defaults}
              media={<ItemArt item={open} big />}
              locale={cafe.locale}
              currency={cafe.currency}
              onAdd={(r) => {
                cart.add({ itemId: open.id, name: open.name, quantity: r.quantity, unitPrice: r.unitPrice, selections: r.selections, summary: summary(open, r.selections), note: r.note });
                toast.success(`Added ${r.quantity} × ${open.name}`);
                setOpen(null);
              }}
            />
          </BottomSheetContent>
        ) : null}
      </BottomSheet>

      {cart.count ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-dashed border-line bg-canvas/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
          <Button size="lg" className="mx-auto flex w-full max-w-2xl justify-between" onClick={() => setCartOpen(true)}>
            <span>View order · {cart.count} {cart.count === 1 ? "item" : "items"}</span>{" "}
            <span className="tabular-nums"><span className="sr-only">, total </span>{money.format(cart.total)}</span>
          </Button>
        </div>
      ) : null}

      <Drawer open={cartOpen} onOpenChange={setCartOpen}>
        <DrawerContent side="bottom" className="mx-auto max-w-2xl">
          <DrawerHeader>
            <DrawerTitle>Your order</DrawerTitle>
            <DrawerDescription>Table {cafe.table}. Pay at the counter or with the waiter.</DrawerDescription>
          </DrawerHeader>
          <ul className="m-0 flex list-none flex-col p-0">
            {cart.lines.map((l) => (
              <li key={l.key} className="flex items-center gap-3 border-b-2 border-dashed border-line py-3 last:border-0">
                <span className="text-2xl" aria-hidden="true">{allItems.find((i) => i.id === l.itemId)?.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{l.name}</span>
                  {l.summary || l.note ? <span className="block text-sm text-fg-muted">{[l.summary, l.note && `“${l.note}”`].filter(Boolean).join(" · ")}</span> : null}
                </span>
                <span role="group" aria-label={`${l.name} quantity`} className="inline-flex items-center rounded-pill border-2 border-line">
                  <button type="button" aria-label={l.quantity === 1 ? `Remove ${l.name}` : `One fewer ${l.name}`} onClick={() => cart.setQty(l.key, l.quantity - 1)} className="grid size-8 place-items-center rounded-full font-bold hover:bg-sunken transition-colors">−</button>
                  <span className="w-6 text-center tabular-nums">{l.quantity}</span>
                  <button type="button" aria-label={`One more ${l.name}`} onClick={() => cart.setQty(l.key, l.quantity + 1)} className="grid size-8 place-items-center rounded-full font-bold hover:bg-sunken transition-colors">+</button>
                </span>
                <span className="w-16 text-end font-semibold tabular-nums">{money.format(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <DrawerFooter className="flex-col gap-3 sm:flex-col">
            <p className="m-0 flex justify-between text-lg font-semibold"><span>Total</span><span className="tabular-nums">{money.format(cart.total)}</span></p>
            <Button
              size="lg"
              disabled={!cart.count}
              onClick={() => {
                cart.place();
                setCartOpen(false);
                router.push(`${BASE}/order`);
              }}
            >
              Send to kitchen
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </main>
  );
};

export default Menu;
