import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Meet · video call", template: "%s · Meet" } };

export default function MeetLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;
}
