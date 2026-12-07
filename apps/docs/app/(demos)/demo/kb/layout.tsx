import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Ask Lemon · help centre", template: "%s · Ask Lemon" } };

export default function KbLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
