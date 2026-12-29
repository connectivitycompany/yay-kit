import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Sections";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Page parts", title: "Sections", description: "Openings, features, prices, contact forms and footers, one file each.", path: "/sections" });

export default Image;
