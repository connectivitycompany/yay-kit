import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Journal", template: "%s · Lemon Journal" } };

export default function JournalLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
