import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Guides";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "How to", title: "Guides", description: "Install, restyle, test and more, with code you can copy.", path: "/guides" });

export default Image;
