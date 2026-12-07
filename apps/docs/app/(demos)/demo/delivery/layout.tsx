import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Zip · track your order", template: "%s · Zip" } };

export default function DeliveryLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
