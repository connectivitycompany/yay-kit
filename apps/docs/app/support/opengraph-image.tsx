import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Support";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Help", title: "Support", description: "Stuck while installing or using YaYKit? Write to us.", path: "/support" });

export default Image;
