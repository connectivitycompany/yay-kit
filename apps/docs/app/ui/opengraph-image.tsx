import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | UI screens";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "App screens", title: "UI screens", description: "Original app screens for money, health, home and work, one file each.", path: "/ui" });

export default Image;
