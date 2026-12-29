import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Book a class · Forma Pilates" } };

const Layout = ({ children }: { children: ReactNode }) => children;

export default Layout;
