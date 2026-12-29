import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Notifications · Lemon Studio", template: "%s · Lemon Studio" } };

const NotificationsLayout = ({ children }: { children: ReactNode }) => <div className="min-h-dvh bg-canvas text-fg">{children}</div>;

export default NotificationsLayout;
