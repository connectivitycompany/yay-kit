import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Helpdesk · Lemon Stickers", template: "%s · Helpdesk" } };

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
