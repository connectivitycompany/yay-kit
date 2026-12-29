"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  EmptyState,
  NumberInput,
} from "@yaykit/ui";
import { BASE, money, shopName } from "./config";
import { CartProvider, useCart } from "./cart";
import { artFor, findProduct, unitPrice } from "./products";

const CartDrawer = () => {
  const cart = useCart();
  return (
    <Drawer open={cart.open} onOpenChange={cart.setOpen}>
      <DrawerContent side="right" className="w-full max-w-md gap-0 p-0">
        <DrawerHeader className="border-b-2 border-dashed border-line p-5">
          <DrawerTitle>Your cart</DrawerTitle>
          <DrawerDescription>{cart.count ? `${cart.count} ${cart.count === 1 ? "pack" : "packs"}` : "Nothing here yet"}</DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto p-5">
          {cart.lines.length === 0 ? (
            <EmptyState title="Your cart is empty" description="Find a pack you love and stick it in here." actions={<Button variant="paper" onClick={() => cart.setOpen(false)}>Keep shopping</Button>} />
          ) : (
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {cart.lines.map((l) => {
                const p = findProduct(l.id);
                if (!p) return null;
                return (
                  <li key={`${l.id}-${l.finish}`} className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={artFor(p)} alt="" width={72} height={72} className="size-18 shrink-0 rounded-[12px] border-[3px] border-edge shadow-sticker" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="m-0 font-display font-extrabold">{p.name}</p>
                          <p className="m-0 text-xs capitalize text-fg-muted">{l.finish}</p>
                        </div>
                        <p className="m-0 font-semibold tabular-nums">{money.format(unitPrice(p, l.finish) * l.qty)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <NumberInput aria-label={`Quantity of ${p.name}`} value={l.qty} min={1} max={99} onValueChange={(v) => v && cart.setQty(l.id, l.finish, v)} className="w-32" />
                        <Button variant="ghost" size="sm" onClick={() => cart.remove(l.id, l.finish)}>Remove</Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {cart.lines.length ? (
          <DrawerFooter className="flex-col gap-3 border-t-2 border-dashed border-line p-5 sm:flex-col sm:justify-start">
            <div className="flex justify-between font-display text-lg font-extrabold">
              <span>Subtotal</span>
              <span className="tabular-nums">{money.format(cart.subtotal)}</span>
            </div>
            <p className="m-0 text-xs text-fg-muted">Shipping and tax at checkout.</p>
            <Button size="lg" asChild onClick={() => cart.setOpen(false)}>
              <Link href={`${BASE}/checkout`}>Checkout</Link>
            </Button>
          </DrawerFooter>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
};

const Header = () => {
  const cart = useCart();
  return (
    <header className="sticky top-0 z-30 border-b-2 border-dashed border-line bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link href={BASE} className="flex items-center gap-2 font-display text-lg font-extrabold">
          <span aria-hidden="true" className="grid size-9 rotate-6 place-items-center rounded-full border-[3px] border-edge bg-accent text-on-accent shadow-sticker">★</span>
          {shopName}
        </Link>
        <Button variant="paper" size="sm" onClick={() => cart.setOpen(true)} aria-label={`Open cart, ${cart.count} ${cart.count === 1 ? "item" : "items"}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 7h14l-1.5 11h-11zM9 7a3 3 0 0 1 6 0" /></svg>
          Cart
          {cart.count ? <Badge variant="tomato">{cart.count}</Badge> : null}
        </Button>
      </div>
    </header>
  );
};

export const ShopChrome = ({ children }: { children: ReactNode }) => (
  <CartProvider>
    <div className="min-h-dvh bg-canvas text-fg">
      <Header />
      <main className="mx-auto max-w-6xl px-5 py-10 pb-24 sm:px-8">{children}</main>
      <CartDrawer />
    </div>
  </CartProvider>
);
