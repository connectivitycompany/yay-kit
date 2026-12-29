import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Getting started";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Start here", title: "Getting started", description: "Install two packages, add two lines of CSS and use your first primitive.", path: "/getting-started" });

export default Image;
