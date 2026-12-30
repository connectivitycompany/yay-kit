import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Figma";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Design", title: "Figma", description: "YaYKit's colours, corners and text sizes as Figma variables.", path: "/figma" });

export default Image;
