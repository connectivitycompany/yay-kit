import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Pages · team wiki", template: "%s · Pages" } };

const PagesLayout = ({ children }: { children: ReactNode }) => <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;

export default PagesLayout;
