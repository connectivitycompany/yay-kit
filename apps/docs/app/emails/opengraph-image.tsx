import { OG_SIZE, pageOgImage } from "@/lib/og";

export const alt = "YaYKit | Emails";
export const size = OG_SIZE;
export const contentType = "image/png";

const Image = () => pageOgImage({ kicker: "Emails", title: "Emails", description: "Invoices, receipts, bookings, reports and more, in your theme's colours.", path: "/emails" });

export default Image;
