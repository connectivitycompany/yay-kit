"use client";

import { NewLabel } from "@/components/new-label";
import { useState, type ComponentType } from "react";
import Link from "next/link";
import { CrumpledFoil, Glitter, InkPull, Lenticular, Linocut, Marbling, Misprint, SatinStitch, SegmentedControl, Sequins, StainedGlass, Terrazzo, Watercolor, Silk, BrushedMetal, Letterpress, CarbonWeave, CrackleGlaze, Airbrush, Guilloche, PoolLight, type ShaderLook } from "@yaykit/ui";
import { BlurIn } from "./blur-in";
import { catalog } from "@/lib/catalog";

const looks: Record<string, ComponentType<ShaderLook>> = {
  "crumpled-foil": CrumpledFoil,
  marbling: Marbling,
  misprint: Misprint,
  "satin-stitch": SatinStitch,
  glitter: Glitter,
  lenticular: Lenticular,
  terrazzo: Terrazzo,
  "ink-pull": InkPull,
  "silk": Silk,
  "brushed-metal": BrushedMetal,
  "letterpress": Letterpress,
  "carbon-weave": CarbonWeave,
  "crackle-glaze": CrackleGlaze,
  "airbrush": Airbrush,
  "guilloche": Guilloche,
  "pool-light": PoolLight,
  "stained-glass": StainedGlass,
  sequins: Sequins,
  linocut: Linocut,
  watercolor: Watercolor,
};

const inks: Record<string, string[] | undefined> = {
  theme: undefined,
  sorbet: ["#fff4ea", "#ff8fa3", "#ffc46b", "#8fd9c4", "#b9a6f2"],
  forest: ["#f1ead6", "#23513f", "#d9822b", "#7fa05a", "#c9b458"],
  midnight: ["#14162b", "#5a5fe0", "#e0569b", "#2bb3a3", "#f2c14e"],
};

export const ShaderGallery = () => {
  const [ink, setInk] = useState("theme");
  return (
    <div className="flex flex-col gap-6">
      <SegmentedControl aria-label="Colours" className="self-start" value={ink} onValueChange={setInk} options={[{ value: "theme", label: "Theme" }, { value: "sorbet", label: "Sorbet" }, { value: "forest", label: "Forest" }, { value: "midnight", label: "Midnight" }]} />
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-2">
        {catalog.find((c) => c.id === "shaders")!.items.filter((e) => looks[e.slug]).map((e, i) => {
          const Look = looks[e.slug]!;
          return (
            <li key={e.slug}>
              <BlurIn order={i % 2} className="flex flex-col gap-3">
                <div className="relative h-72 overflow-hidden rounded-card border-2 border-line bg-surface">
                  <Look colors={inks[ink]} className="absolute inset-0" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="flex items-center gap-2"><Link href={`/primitives/${e.slug}`} prefetch={false} className="w-fit rounded-[6px] font-display text-lg font-extrabold underline decoration-line decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">{e.name}</Link><NewLabel href={`/primitives/${e.slug}`} /></span>
                  <p className="m-0 text-fg-muted">{e.description}</p>
                </div>
              </BlurIn>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
