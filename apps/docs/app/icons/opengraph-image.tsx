import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Icons";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Animated", title: "Icons", description: "Line icons that act out what they mean. Hover to play, click to copy.", path: "/icons" });

export default Image;
