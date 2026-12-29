import { ImageResponse } from "next/og";
import { faviconDataUri } from "@/lib/og";

const SIZES = [192, 512] as const;

export const dynamicParams = false;
export const generateStaticParams = () => SIZES.map((s) => ({ size: `${s}.png` }));

export const GET = async (_req: Request, { params }: { params: Promise<{ size: string }> }) => {
  const px = Number.parseInt((await params).size, 10);
  return new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={faviconDataUri} width={px} height={px} alt="" />,
    { width: px, height: px },
  );
};
