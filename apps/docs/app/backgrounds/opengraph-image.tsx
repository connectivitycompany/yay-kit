import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Backgrounds";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Something behind it all", title: "Backgrounds", description: "Stars, contour maps, foil and fireworks for your heroes and sections.", path: "/backgrounds" });

export default Image;
