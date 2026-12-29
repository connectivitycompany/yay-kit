import type { ReactNode } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "StickerConf 2027" }, description: "A conference site built with YaYKit." };

const Layout = ({ children }: { children: ReactNode }) => children;

export default Layout;
