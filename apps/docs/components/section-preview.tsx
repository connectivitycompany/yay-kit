"use client";

import { useState } from "react";
import { SegmentedControl } from "@yaykit/ui";
import { LiveFrame } from "./live-frame";

const widths: Record<string, number | undefined> = { full: undefined, tablet: 768, phone: 375 };

/** A section or screen in its own frame, so it can be tried at the width of a phone or a tablet. */
export const SectionPreview = ({ src, name, start = "full" }: { src: string; name: string; start?: "full" | "phone" }) => {
  const [size, setSize] = useState<string>(start);
  return (
    <div className="flex flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-sunken shadow-sticker">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-line px-3 py-2">
        <SegmentedControl aria-label="Preview width" size="sm" className="max-sm:hidden" value={size} onValueChange={setSize} options={[{ value: "full", label: "Full" }, { value: "tablet", label: "Tablet" }, { value: "phone", label: "Phone" }]} />
        <a href={src} target="_blank" rel="noreferrer" className="ms-auto rounded-pill px-3 py-1 text-sm font-semibold underline decoration-primary decoration-2 underline-offset-2">Open in new tab ↗</a>
      </div>
      <div className="mx-auto h-[46rem] max-h-[85dvh] w-full transition-[max-width] duration-300 ease-settle motion-reduce:transition-none" style={{ maxWidth: widths[size] ?? "100%" }}>
        <LiveFrame src={src} title={`${name} live preview`} className="size-full" />
      </div>
    </div>
  );
};
