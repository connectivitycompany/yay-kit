import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Café · till", template: "%s · Lemon Café" } };

const PosLayout = ({ children }: { children: ReactNode }) => <div className="min-h-dvh bg-canvas text-fg">{children}</div>;

export default PosLayout;
