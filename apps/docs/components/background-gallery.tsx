"use client";

import { NewLabel } from "@/components/new-label";
import type { ReactNode } from "react";
import Link from "next/link";
import { CuttingMat, Fireworks, GlyphField, GradientWash, Halftone, HexGrid, HoloFoil, KoiPond, HarpStrings, Skyline, Circuit, Blueprint, Meadow, PaintBlobs, PaperPlanes, Rainfall, Starfield, StickerField, Topography, Tunnel } from "@yaykit/ui";
import { BlurIn } from "./blur-in";
import { catalog } from "@/lib/catalog";

const fill = "absolute inset-0";
const live: Record<string, ReactNode> = {
  "holo-foil": <HoloFoil className={fill} />,
  halftone: <Halftone className={`${fill} text-primary/45`} dot={2.2} gap={16} />,
  "sticker-field": <StickerField className={fill} count={16} />,
  "cutting-mat": <CuttingMat className={`${fill} text-fg/20`} />,
  "paint-blobs": <PaintBlobs className={fill} />,
  "gradient-wash": <GradientWash className={fill} />,
  starfield: <Starfield pointer="parallax" glow className={fill} />,
  topography: <Topography className={fill} />,
  "glyph-field": <GlyphField className={fill} />,
  "hex-grid": <HexGrid className={fill} />,
  fireworks: <Fireworks className={fill} />,
  tunnel: <Tunnel className={fill} />,
  "harp-strings": <HarpStrings className={fill} count={34} />,
  skyline: <Skyline className={fill} />,
  circuit: <Circuit className={fill} />,
  blueprint: <Blueprint className={fill} room={120} />,
  rainfall: <Rainfall className={fill} />,
  meadow: <Meadow className={fill} />,
  "paper-planes": <PaperPlanes count={4} className={fill} />,
  "koi-pond": <KoiPond count={5} className={fill} />,
};

export const BackgroundGallery = () => (
  <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
    {catalog.find((c) => c.title === "Backgrounds")!.items.map((e, i) => (
      <li key={e.slug}>
        <BlurIn order={i % 4} className="flex flex-col gap-3">
          <div className="relative h-56 overflow-hidden rounded-card border-2 border-line bg-surface">{live[e.slug]}</div>
          <div className="flex flex-col gap-0.5">
            <span className="flex items-center gap-2"><Link href={`/primitives/${e.slug}`} prefetch={false} className="w-fit rounded-[6px] font-display text-lg font-extrabold underline decoration-line decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">{e.name}</Link><NewLabel href={`/primitives/${e.slug}`} /></span>
            <p className="m-0 text-fg-muted">{e.description}</p>
          </div>
        </BlurIn>
      </li>
    ))}
  </ul>
);
