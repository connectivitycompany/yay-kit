import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Bench · prompt playground", template: "%s · Bench" } };

const PlaygroundLayout = ({ children }: { children: ReactNode }) => <div className="min-h-dvh bg-canvas text-fg">{children}</div>;

export default PlaygroundLayout;
