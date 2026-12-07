import type { Metadata } from "next";
import { ShopChrome } from "./_lib/chrome";
import { shopName } from "./_lib/config";

export const metadata: Metadata = { title: { absolute: shopName, template: `%s · ${shopName}` } };

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ShopChrome>{children}</ShopChrome>;
}
