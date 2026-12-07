import { ImageResponse } from "next/og";
import { faviconDataUri } from "@/lib/og";

const SIZES = [192, 512] as const;

export const dynamicParams = false;
export function generateStaticParams() {
  return SIZES.map((s) => ({ size: `${s}.png` }));
}

/** PNG app icons for the web manifest (/icons/192.png, /icons/512.png). */
export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const px = Number.parseInt((await params).size, 10);
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={faviconDataUri} width={px} height={px} alt="" />,
    { width: px, height: px },
  );
}
