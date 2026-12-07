import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Wander · your trip", template: "%s · Wander" } };

export default function TravelLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
