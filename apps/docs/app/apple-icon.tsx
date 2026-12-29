import { ImageResponse } from "next/og";
import { faviconDataUri } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const AppleIcon = () => new ImageResponse(
  // eslint-disable-next-line @next/next/no-img-element
  <img src={faviconDataUri} width={180} height={180} alt="" />,
  size,
);

export default AppleIcon;
