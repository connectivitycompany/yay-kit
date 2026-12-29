import type { ReactNode } from "react";
import type { Metadata } from "next";
import { BackPill } from "./back-pill";

/**
 * Wraps every template demo on the docs site. It is NOT part of the templates:
 * copy only the folder of the template you want (e.g. demo/landing).
 */
export const metadata: Metadata = { robots: { index: false, follow: true } };

const DemoLayout = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <BackPill />
  </>
);

export default DemoLayout;
