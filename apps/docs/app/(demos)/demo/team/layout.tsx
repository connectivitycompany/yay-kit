import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Hive · team chat", template: "%s · Hive" } };

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
