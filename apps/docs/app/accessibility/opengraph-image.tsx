import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Accessibility";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Guide", title: "Accessibility", description: "Keyboards, screen readers, contrast, right-to-left and calm mode.", path: "/accessibility" });

export default Image;
