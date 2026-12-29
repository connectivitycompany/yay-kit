import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Colors";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Colour system", title: "Colors", description: "A full accessible system from one brand colour, and 13 ramps to copy.", path: "/colors" });

export default Image;
