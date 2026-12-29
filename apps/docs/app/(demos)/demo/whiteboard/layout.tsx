import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sketchpad · whiteboard", template: "%s · Sketchpad" } };

const WhiteboardLayout = ({ children }: { children: ReactNode }) => <div className="h-dvh overflow-hidden bg-canvas text-fg">{children}</div>;

export default WhiteboardLayout;
