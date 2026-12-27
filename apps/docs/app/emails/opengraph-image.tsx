import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "Emails · YaYKit";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return pageOgImage({ kicker: "Emails", title: "Emails", description: "Invoices, receipts, bookings, reports and more, in your theme's colours.", path: "/emails" });
}
