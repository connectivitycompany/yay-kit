import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Penny · banking", template: "%s · Penny" } };

export default function BankLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
