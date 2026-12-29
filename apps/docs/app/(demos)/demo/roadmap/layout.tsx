import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Lemon Ideas · feedback & roadmap", template: "%s · Lemon Ideas" } };

const RoadmapLayout = ({ children }: { children: ReactNode }) => <div className="min-h-dvh bg-canvas text-fg">{children}</div>;

export default RoadmapLayout;
