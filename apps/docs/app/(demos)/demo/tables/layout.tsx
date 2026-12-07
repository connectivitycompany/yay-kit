import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Tables · Lemon Studio", template: "%s · Tables" } };

export default function TablesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
