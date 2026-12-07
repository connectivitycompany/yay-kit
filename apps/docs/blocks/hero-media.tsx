"use client";

import { Button, MediaExpand } from "@yaykit/ui";

const photo = `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><rect width="1600" height="1000" fill="#3fc1a0"/><g fill="#fff" opacity=".9">${Array.from({ length: 14 }, (_, i) => `<rect x="${(i * 211) % 1500}" y="${(i * 137) % 900}" width="140" height="140" rx="40" transform="rotate(${(i * 23) % 40 - 20} ${(i * 211) % 1500 + 70} ${(i * 137) % 900 + 70})"/>`).join("")}</g></svg>`)}`;

export default function HeroMediaBlock() {
  return (
    <MediaExpand
      className="w-full"
      // eslint-disable-next-line @next/next/no-img-element
      media={<img src={photo} alt="Hundreds of stickers on a cutting mat" />}
      title={<h2 className="m-0 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold tracking-[-0.05em] text-[#fff] drop-shadow-lg">Inside the studio</h2>}
    >
      <Button size="lg">Book a studio visit</Button>
    </MediaExpand>
  );
}
