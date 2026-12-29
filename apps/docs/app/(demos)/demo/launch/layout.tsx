import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Stickerbox — launching soon" }, description: "A product launch and waitlist page built with YaYKit." };

const Layout = ({ children }: { children: ReactNode }) => children;

export default Layout;
