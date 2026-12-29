import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | AI";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Bring any model", title: "AI", description: "Voices, plans, answers with sources, and agents that ask first.", path: "/ai" });

export default Image;
