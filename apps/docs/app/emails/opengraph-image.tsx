import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Emails · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Emails", title: "Emails", description: "Receipt, welcome, password reset and invite, in your theme's colours.", path: "/emails" });
}
