"use client";

/** The order basket, kept in the browser so a refresh doesn't lose it. */
import { createContext, useContext, useEffect, useState } from "react";
import type { OptionSelections } from "@yaykit/ui";

export interface CartLine {
  key: string;
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  selections: OptionSelections;
  summary: string;
  note?: string;
}
export interface PlacedOrder {
  id: string;
  lines: CartLine[];
  total: number;
  placedAt: number;
}

interface Cart {
  lines: CartLine[];
  add: (l: Omit<CartLine, "key">) => void;
  setQty: (key: string, q: number) => void;
  clear: () => void;
  total: number;
  count: number;
  order: PlacedOrder | null;
  place: () => PlacedOrder;
}

const CartContext = createContext<Cart | null>(null);
const KEY = "lemon-cafe-cart";
const ORDER = "lemon-cafe-order";

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [order, setOrder] = useState<PlacedOrder | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      setLines(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
      setOrder(JSON.parse(localStorage.getItem(ORDER) ?? "null"));
    } catch {
      /* fresh start */
    }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
      localStorage.setItem(ORDER, JSON.stringify(order));
    } catch {
      /* blocked — this visit only */
    }
  }, [lines, order, loaded]);

  const total = Math.round(lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0) * 100) / 100;
  const value: Cart = {
    lines,
    total,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    add: (l) => setLines((ls) => [...ls, { ...l, key: `${l.itemId}-${Date.now()}` }]),
    setQty: (key, q) => setLines((ls) => (q <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, quantity: q } : l)))),
    clear: () => setLines([]),
    order,
    place: () => {
      const o = { id: `A${Math.floor(100 + Math.random() * 900)}`, lines, total, placedAt: Date.now() };
      setOrder(o);
      setLines([]);
      return o;
    },
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart needs <CartProvider>");
  return c;
};
