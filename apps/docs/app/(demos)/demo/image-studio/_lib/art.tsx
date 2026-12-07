import { cn } from "@yaykit/ui";
import type { Art } from "./generate";

const ratioClass: Record<string, string> = { "1:1": "aspect-square", "4:5": "aspect-[4/5]", "16:9": "aspect-video" };

/** Draws one generated sticker. Swap for <img src={art.url} alt={art.prompt} /> with a real model. */
export function ArtView({ art, className }: { art: Art; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`Sticker: ${art.prompt}`}
      className={cn("relative grid w-full place-items-center overflow-hidden rounded-[18px] border-[3px] border-edge shadow-sticker", ratioClass[art.ratio] ?? "aspect-square", className)}
      style={{ background: `linear-gradient(135deg, ${art.from}, ${art.to})` }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid w-[58%] max-w-48 place-items-center border-[6px] border-white bg-white/25 shadow-[0_10px_24px_-8px_rgb(0_0_0/0.45)] aspect-square",
          art.shape === "circle" ? "rounded-full" : art.shape === "squircle" ? "rounded-[30%]" : "rounded-[22%] [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]",
        )}
        style={{ rotate: `${art.tilt}deg` }}
      >
        <span className="text-[clamp(2rem,9vw,4.5rem)] leading-none">{art.emoji}</span>
      </span>
    </div>
  );
}
