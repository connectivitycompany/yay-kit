import type { ReactNode } from "react";
import type { Metadata } from "next";
import { CartProvider } from "./_lib/cart";

export const metadata: Metadata = { title: { absolute: "Lemon Café · Table 7", template: "%s · Lemon Café" } };

const MenuLayout = ({ children }: { children: ReactNode }) => (
  <CartProvider>
    <div className="min-h-dvh bg-canvas text-fg">{children}</div>
  </CartProvider>
);

export default MenuLayout;
