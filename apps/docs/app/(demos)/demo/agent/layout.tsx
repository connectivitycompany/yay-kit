import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Scout · AI agent", template: "%s · Scout" } };

const AgentLayout = ({ children }: { children: ReactNode }) => <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;

export default AgentLayout;
