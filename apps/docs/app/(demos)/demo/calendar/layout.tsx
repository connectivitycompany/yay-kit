import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Days", template: "%s · Lemon Days" } };

export default function CalendarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
