import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Bench · prompt playground", template: "%s · Bench" } };

export default function PlaygroundLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
