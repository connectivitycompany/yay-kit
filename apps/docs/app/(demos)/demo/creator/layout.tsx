import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Mira Studio", template: "%s · Mira Studio" } };

export default function CreatorLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
