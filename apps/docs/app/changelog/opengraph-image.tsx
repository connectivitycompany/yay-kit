import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Changelog";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "News", title: "Changelog", description: "What changed in each release, and what's coming next.", path: "/changelog" });

export default Image;
