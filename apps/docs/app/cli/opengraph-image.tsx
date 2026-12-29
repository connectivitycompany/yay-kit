import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Command line";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Terminal", title: "Command line", description: "Find primitives and copy sections, screens or whole templates into your project.", path: "/cli" });

export default Image;
