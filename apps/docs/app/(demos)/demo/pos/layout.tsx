import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Café · till", template: "%s · Lemon Café" } };

export default function PosLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
