import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Skills";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "For AI agents", title: "Skills", description: "Teach your AI assistant to build, animate and check YaYKit interfaces.", path: "/skills" });

export default Image;
