import type { Glyph as GlyphName } from "@/lib/catalog";

/**
 * Tiny line drawings for empty album slots — a hint of what will be stuck there.
 * Drawn in one weight on an 80×56 board; `currentColor` keeps them theme-aware.
 */

const s = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const shapes: Record<GlyphName, React.ReactNode> = {
  box: <rect x="24" y="12" width="32" height="32" rx="7" {...s} />,
  frame: (
    <>
      <rect x="12" y="8" width="56" height="40" rx="8" {...s} />
      <path d="M22 20h22M22 30h34" {...s} />
    </>
  ),
  grid: (
    <>
      <rect x="14" y="8" width="22" height="18" rx="5" {...s} />
      <rect x="44" y="8" width="22" height="18" rx="5" {...s} />
      <rect x="14" y="30" width="22" height="18" rx="5" {...s} />
      <rect x="44" y="30" width="22" height="18" rx="5" {...s} />
    </>
  ),
  stack: (
    <>
      <rect x="14" y="8" width="52" height="11" rx="5" {...s} />
      <rect x="14" y="23" width="52" height="11" rx="5" {...s} />
      <rect x="14" y="38" width="52" height="11" rx="5" {...s} />
    </>
  ),
  bars: (
    <>
      <rect x="10" y="20" width="18" height="16" rx="5" {...s} />
      <rect x="31" y="20" width="18" height="16" rx="5" {...s} />
      <rect x="52" y="20" width="18" height="16" rx="5" {...s} />
    </>
  ),
  lines: <path d="M14 14h52M14 25h44M14 36h52M14 47h30" {...s} />,
  list: (
    <>
      <circle cx="18" cy="15" r="3" fill="currentColor" />
      <circle cx="18" cy="28" r="3" fill="currentColor" />
      <circle cx="18" cy="41" r="3" fill="currentColor" />
      <path d="M28 15h36M28 28h30M28 41h34" {...s} />
    </>
  ),
  pill: (
    <>
      <rect x="12" y="17" width="56" height="22" rx="11" {...s} />
      <path d="M28 28h24" {...s} />
    </>
  ),
  dots: (
    <>
      {[16, 32, 48, 64].map((x) => (
        <rect key={x} x={x - 6} y="20" width="12" height="16" rx="4" {...s} />
      ))}
    </>
  ),
  toggle: (
    <>
      <rect x="18" y="16" width="44" height="24" rx="12" {...s} />
      <circle cx="50" cy="28" r="7" fill="currentColor" />
    </>
  ),
  check: (
    <>
      <rect x="26" y="14" width="28" height="28" rx="8" {...s} />
      <path d="M33 28l5 5 9-10" {...s} />
    </>
  ),
  radio: (
    <>
      <circle cx="40" cy="28" r="14" {...s} />
      <circle cx="40" cy="28" r="6" fill="currentColor" />
    </>
  ),
  slider: (
    <>
      <path d="M12 28h56" {...s} />
      <circle cx="34" cy="28" r="8" {...s} fill="var(--yay-color-surface)" />
    </>
  ),
  input: (
    <>
      <rect x="10" y="17" width="60" height="22" rx="7" {...s} />
      <path d="M18 24v8" {...s} />
    </>
  ),
  text: <path d="M18 14h44M40 14v30M30 44h20" {...s} />,
  calendar: (
    <>
      <rect x="16" y="10" width="48" height="38" rx="7" {...s} />
      <path d="M16 21h48M27 6v8M53 6v8" {...s} />
      <circle cx="30" cy="32" r="2.5" fill="currentColor" />
      <circle cx="40" cy="32" r="2.5" fill="currentColor" />
      <circle cx="50" cy="32" r="2.5" fill="currentColor" />
      <circle cx="30" cy="41" r="2.5" fill="currentColor" />
    </>
  ),
  image: (
    <>
      <rect x="14" y="8" width="52" height="40" rx="7" {...s} />
      <circle cx="29" cy="21" r="4" {...s} />
      <path d="M14 42l16-14 12 10 8-6 16 12" {...s} />
    </>
  ),
  chart: <path d="M14 46V10M14 46h54M22 38l12-12 9 7 17-19" {...s} />,
  table: (
    <>
      <rect x="12" y="10" width="56" height="36" rx="6" {...s} />
      <path d="M12 22h56M12 34h56M32 10v36" {...s} />
    </>
  ),
  chat: (
    <>
      <path d="M14 12h52a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H34l-10 8v-8H14a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6Z" {...s} />
      <path d="M22 24h32" {...s} />
    </>
  ),
  menu: (
    <>
      <rect x="16" y="6" width="48" height="12" rx="5" {...s} />
      <rect x="16" y="22" width="48" height="28" rx="6" {...s} />
      <path d="M24 31h26M24 41h20" {...s} />
    </>
  ),
  window: (
    <>
      <rect x="10" y="8" width="60" height="40" rx="8" {...s} />
      <path d="M10 18h60" {...s} />
      <circle cx="60" cy="13" r="1.5" fill="currentColor" />
    </>
  ),
  tabs: (
    <>
      <path d="M10 22h60v24H10z" {...s} />
      <rect x="14" y="10" width="18" height="12" rx="4" {...s} />
      <path d="M38 16h12M56 16h8" {...s} />
    </>
  ),
  steps: (
    <>
      <circle cx="16" cy="28" r="6" fill="currentColor" />
      <circle cx="40" cy="28" r="6" {...s} />
      <circle cx="64" cy="28" r="6" {...s} />
      <path d="M22 28h12M46 28h12" {...s} strokeDasharray="3 4" />
    </>
  ),
  star: (
    <path d="M40 9l5.6 11.4 12.6 1.8-9.1 8.9 2.1 12.5L40 37.7l-11.2 5.9 2.1-12.5-9.1-8.9 12.6-1.8Z" {...s} />
  ),
  spark: (
    <path d="M40 8c1.4 10 6 14.6 16 16-10 1.4-14.6 6-16 16-1.4-10-6-14.6-16-16 10-1.4 14.6-6 16-16Z" {...s} />
  ),
  globe: (
    <>
      <circle cx="40" cy="28" r="19" {...s} />
      <path d="M21 28h38M40 9c6 6 6 32 0 38M40 9c-6 6-6 32 0 38" {...s} />
    </>
  ),
  code: <path d="M30 16l-12 12 12 12M50 16l12 12-12 12M44 12l-8 32" {...s} />,
  ring: <circle cx="40" cy="28" r="16" {...s} strokeDasharray="6 5" />,
};

export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 80 56" className={className} aria-hidden="true">
      {shapes[name]}
    </svg>
  );
}
