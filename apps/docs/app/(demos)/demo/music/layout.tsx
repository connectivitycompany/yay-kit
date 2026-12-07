import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Hum · music & podcasts", template: "%s · Hum" } };

export default function MusicLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
