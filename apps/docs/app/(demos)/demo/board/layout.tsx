import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Stickyboard", template: "%s · Stickyboard" } };

const BoardLayout = ({ children }: { children: ReactNode }) => <Shell>{children}</Shell>;

export default BoardLayout;
