import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Pop Ads", template: "%s · Pop Ads" } };

const MarketingLayout = ({ children }: { children: ReactNode }) => <Shell>{children}</Shell>;

export default MarketingLayout;
