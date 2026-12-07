import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemonpay status", template: "%s · Lemonpay status" } };

export default function StatusLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
