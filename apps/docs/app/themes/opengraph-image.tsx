import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Themes";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Make it yours", title: "Themes", description: "Pick a palette or build your own, with contrast and colour-blind checks.", path: "/themes" });

export default Image;
