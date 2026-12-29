import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Charts";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Start with the question", title: "Charts", description: "Lines, bars, scatter, radar, treemap and a world map, with no chart library.", path: "/charts" });

export default Image;
