import { allHelpers } from "@/lib/helpers";
import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Helpers";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: `${allHelpers.length} helpers`, title: "Helpers", description: "React hooks and small functions for the things every app needs.", path: "/helpers" });

export default Image;
