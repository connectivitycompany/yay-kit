import type { ReactNode } from "react";
import type { Metadata } from "next";
import { ShopChrome } from "./_lib/chrome";
import { shopName } from "./_lib/config";

export const metadata: Metadata = { title: { absolute: shopName, template: `%s · ${shopName}` } };

const ShopLayout = ({ children }: { children: ReactNode }) => <ShopChrome>{children}</ShopChrome>;

export default ShopLayout;
