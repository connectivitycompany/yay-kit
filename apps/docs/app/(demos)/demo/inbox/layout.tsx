import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Postbox · mail", template: "%s · Postbox" } };

const InboxLayout = ({ children }: { children: ReactNode }) => <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;

export default InboxLayout;
