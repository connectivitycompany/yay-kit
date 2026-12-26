import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Getting started · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Start here", title: "Getting started", description: "Install two packages, add two lines of CSS and use your first primitive.", path: "/getting-started" });
}
