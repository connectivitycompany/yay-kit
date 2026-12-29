import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Sticky — your sticker assistant" }, description: "An AI chat app built with YaYKit." };

const Layout = ({ children }: { children: ReactNode }) => children;

export default Layout;
