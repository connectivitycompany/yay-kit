import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Book · Lemon Stickers Studio", template: "%s · Lemon Stickers Studio" } };

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-canvas text-fg">{children}</div>;
}
