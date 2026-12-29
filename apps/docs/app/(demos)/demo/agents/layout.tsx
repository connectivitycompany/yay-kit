import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Huddle", template: "%s · Huddle" } };

const AgentsLayout = ({ children }: { children: ReactNode }) => <Shell><h1 className="sr-only">Huddle</h1>{children}</Shell>;

export default AgentsLayout;
