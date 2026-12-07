import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Pulse · today", template: "%s · Pulse" } };

export default function FitnessLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
