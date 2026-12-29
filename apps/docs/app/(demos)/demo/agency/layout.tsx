import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Peel & Co — brands people want to stick on things" }, description: "A small branding studio site built with YaYKit." };

const Layout = ({ children }: { children: ReactNode }) => children;

export default Layout;
