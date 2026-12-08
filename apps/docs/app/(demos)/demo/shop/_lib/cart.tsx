"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { findProduct, unitPrice } from "./products";

export interface CartLine {
  id: string;
  finish: string;
  qty: number;
}

interface CartValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: CartLine) => void;
  setQty: (id: string, finish: string, qty: number) => void;
  remove: (id: string, finish: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);
const KEY = "yay-demo-cart";

/** Cart state, kept in this browser. Swap for your commerce backend's cart. */
export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);

  // read the saved cart first; only start saving once that's done, so an empty
  // first render never overwrites what was stored
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setLines(JSON.parse(saved));
    } catch {
      /* storage blocked — start empty */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, loaded]);

  const value = useMemo<CartValue>(() => {
    const same = (l: CartLine, id: string, finish: string) => l.id === id && l.finish === finish;
    return {
      lines,
      open,
      setOpen,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => { const p = findProduct(l.id); return n + (p ? unitPrice(p, l.finish) : 0) * l.qty; }, 0),
      add: (line) =>
        setLines((ls) =>
          ls.some((l) => same(l, line.id, line.finish))
            ? ls.map((l) => (same(l, line.id, line.finish) ? { ...l, qty: l.qty + line.qty } : l))
            : [...ls, line],
        ),
      setQty: (id, finish, qty) => setLines((ls) => ls.map((l) => (same(l, id, finish) ? { ...l, qty } : l))),
      remove: (id, finish) => setLines((ls) => ls.filter((l) => !same(l, id, finish))),
      clear: () => setLines([]),
    };
  }, [lines, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
};
