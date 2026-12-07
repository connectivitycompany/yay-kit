import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Postbox · mail", template: "%s · Postbox" } };

export default function InboxLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
