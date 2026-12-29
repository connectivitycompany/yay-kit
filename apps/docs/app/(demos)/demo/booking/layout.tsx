import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Book · Lemon Stickers Studio", template: "%s · Lemon Stickers Studio" } };

const BookingLayout = ({ children }: { children: ReactNode }) => <div className="min-h-dvh bg-canvas text-fg">{children}</div>;

export default BookingLayout;
