import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Shell } from "./_lib/shell";

export const metadata: Metadata = { title: { absolute: "Sticker Lab", template: "%s · Sticker Lab" } };

const ImageStudioLayout = ({ children }: { children: ReactNode }) => <Shell><h1 className="sr-only">Sticker Lab</h1>{children}</Shell>;

export default ImageStudioLayout;
