import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Cinema", template: "%s · Lemon Cinema" } };

export default function CinemaLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
