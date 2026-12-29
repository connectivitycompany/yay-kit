import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Crew", template: "%s · Crew" } };

const HrLayout = ({ children }: { children: ReactNode }) => <Shell>{children}</Shell>;

export default HrLayout;
