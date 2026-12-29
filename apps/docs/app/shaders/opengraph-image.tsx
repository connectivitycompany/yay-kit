import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Shaders";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Live backgrounds", title: "Shaders", description: "Foil, glitter, marbling and embroidery, painted live by the graphics card.", path: "/shaders" });

export default Image;
