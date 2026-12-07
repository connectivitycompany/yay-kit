"use client";

import { MasonryGallery } from "@yaykit/ui";
import { projectArt, projects } from "./content";

export function Work() {
  return (
    <MasonryGallery
      columns={{ minWidth: 240 }}
      images={projects.map((p) => ({ src: projectArt(p), alt: `${p.title} — ${p.tag}`, width: 400, height: p.h, caption: `${p.title} · ${p.tag}` }))}
    />
  );
}
