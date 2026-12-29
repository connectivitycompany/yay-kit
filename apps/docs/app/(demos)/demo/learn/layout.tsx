import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Doodle School", template: "%s · Doodle School" } };

const LearnLayout = ({ children }: { children: ReactNode }) => <div className="min-h-dvh bg-canvas text-fg">{children}</div>;

export default LearnLayout;
