import { useId, type ReactNode, type SVGProps } from "react";
import { cn } from "@yaykit/ui";
import type { DesignStyleId } from "@/lib/design-styles";

/* One chair, eight ways. Every colour comes from the style, so the posters follow light and dark. */

const v = (name: string) => `var(--yay-color-${name})`;
const display = { fontFamily: "var(--yay-font-display-stack)" };
const body = { fontFamily: "var(--yay-font-body-stack)" };

/** The same chair every time, 110 by 140, seen from the side. */
const Chair = ({ x = 0, y = 0, size = 1, ...line }: SVGProps<SVGGElement> & { x?: number; y?: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} fill="none" {...line}><path d="M20 6L31 78H84L95 136" /><path d="M31 78L19 136" /></g>
);

const Minimal = () => (
  <>
    <rect width="320" height="420" fill={v("sunken")} />
    <Chair x={146} y={196} size={1.05} stroke={v("fg")} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M32 340H288" stroke={v("fg")} strokeOpacity=".25" />
    <g fill={v("fg")} style={display}><text x="32" y="50" fontSize="17" fontWeight="500">Chair</text><text x="288" y="50" fontSize="17" fontWeight="500" textAnchor="end" fillOpacity=".62">01</text></g>
    <text x="32" y="368" fontSize="12" fill={v("fg-muted")} style={body}>Ash, 3.4 kg</text>
  </>
);

const Swiss = () => (
  <>
    <rect width="320" height="420" fill={v("surface")} />
    <circle cx="214" cy="138" r="92" fill={v("primary")} />
    <text transform="translate(116 404) rotate(-90)" fontSize="136" fontWeight="800" letterSpacing="-8" fill={v("fg")} style={display}>Chair</text>
    <Chair x={150} y={156} size={1.36} stroke={v("fg")} strokeWidth="13" />
    <g fill={v("fg")} fontSize="10.5" fontWeight="600" style={body}><text x="136" y="388">Halden</text><text x="136" y="402">Autumn 2026</text><text x="228" y="388">Oak, steel</text><text x="228" y="402">No. 01–24</text></g>
  </>
);

const Editorial = () => (
  <>
    <rect width="320" height="420" fill={v("surface")} />
    <text x="160" y="80" textAnchor="middle" fontSize="80" fontWeight="500" letterSpacing="-3" fill={v("fg")} style={display}>Halden</text>
    <g stroke={v("fg")}><path d="M24 98H296" /><path d="M24 118H296" strokeOpacity=".4" /></g>
    <g fill={v("fg-muted")} fontSize="10" style={body}><text x="24" y="112">Issue 12</text><text x="160" y="112" textAnchor="middle">The sitting issue</text><text x="296" y="112" textAnchor="end">Autumn</text></g>
    <path d="M78 340V220A82 82 0 0 1 242 220V340Z" fill={v("accent")} />
    <Chair x={100} y={182} size={1.1} stroke="#7a1f2b" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <text x="160" y="376" textAnchor="middle" fontSize="21" fill={v("fg")} style={display}>In praise of staying put</text>
    <text x="160" y="396" textAnchor="middle" fontSize="11" fill={v("fg-muted")} style={body}>Eight makers on the one thing they kept</text>
  </>
);

const Retro = () => (
  <>
    <rect width="320" height="420" fill={v("canvas")} />
    <g fill="none" strokeWidth="24">{[["primary", 146], ["accent", 122], ["success", 98]].map(([c, r]) => <path key={r} d={`M${160 - Number(r)} 420V212A${r} ${r} 0 0 1 ${160 + Number(r)} 212V420`} stroke={v(String(c))} />)}</g>
    <path d="M74 420V212A86 86 0 0 1 246 212V420Z" fill={v("surface")} />
    <Chair x={102} y={158} size={1.06} stroke={v("fg")} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
    <text x="160" y="368" textAnchor="middle" fontSize="34" fill={v("primary")} style={display}>Halden</text>
    <text x="160" y="391" textAnchor="middle" fontSize="12.5" fontWeight="600" fill={v("fg")} style={body}>Sit back, stay a while</text>
  </>
);

const PopArt = ({ id }: { id: string }) => (
  <>
    <defs><pattern id={`${id}d`} width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="5.5" cy="5.5" r="2.7" fill="#0d0d0d" fillOpacity=".22" /></pattern></defs>
    {([["#ffd400", "#0b45d9", 0, 0], ["#ff5a5f", "#fff", 160, 0], ["#3fd0a4", "#ff5a5f", 0, 170], ["#0b45d9", "#ffd400", 160, 170]] as const).map(([ground, ink, x, y], i) => (
      <g key={ground}>
        <rect x={x} y={y} width="160" height="170" fill={ground} />
        {i % 3 ? null : <rect x={x} y={y} width="160" height="170" fill={`url(#${id}d)`} />}
        <Chair x={x + 28} y={y + 20} size={0.94} stroke="#0d0d0d" strokeWidth="21" strokeLinejoin="round" />
        <Chair x={x + 28} y={y + 20} size={0.94} stroke={ink} strokeWidth="11" strokeLinejoin="round" />
      </g>
    ))}
    <rect y="340" width="320" height="80" fill="#fffdf4" />
    <path d="M160 0V340M0 170H320M0 340H320" stroke="#0d0d0d" strokeWidth="6" />
    <text x="160" y="401" textAnchor="middle" fontSize="54" fill="#0d0d0d" style={display}>TAKE A SEAT</text>
  </>
);

const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const Y2k = ({ id }: { id: string }) => (
  <>
    <defs>
      <linearGradient id={`${id}s`} x2="0" y2="1"><stop stopColor="#5f7fe8" /><stop offset=".55" stopColor="#c3cdf7" /><stop offset="1" stopColor="#ffc2e8" /></linearGradient>
      <linearGradient id={`${id}m`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="140"><stop stopColor="#fff" /><stop offset=".3" stopColor="#8fa3d9" /><stop offset=".46" stopColor="#24356f" /><stop offset=".56" stopColor="#dfe7ff" /><stop offset=".8" stopColor="#8294cc" /><stop offset="1" stopColor="#f6f8ff" /></linearGradient>
      <radialGradient id={`${id}o`} cx=".35" cy=".28"><stop stopColor="#fff" /><stop offset=".5" stopColor="#ff9edb" /><stop offset="1" stopColor="#8a4fd6" /></radialGradient>
    </defs>
    <rect width="320" height="420" fill={`url(#${id}s)`} />
    <ellipse cx="160" cy="214" rx="142" ry="42" transform="rotate(-16 160 214)" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="5" />
    <Chair x={82} y={104} size={1.42} stroke="#1a2a63" strokeOpacity=".35" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
    <Chair x={80} y={100} size={1.42} stroke={`url(#${id}m)`} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 214A142 42 0 0 0 302 214" transform="rotate(-16 160 214)" fill="none" stroke="#fff" strokeWidth="6" />
    <circle cx="262" cy="112" r="25" fill={`url(#${id}o)`} />
    <g fill="#fff"><path d={star(56, 96, 24)} /><path d={star(270, 318, 17)} /><path d={star(92, 50, 10)} /></g>
    <text x="160" y="368" textAnchor="middle" fontSize="33" fontWeight="600" letterSpacing="-1.5" fill="#1a2a63" style={display}>halden</text>
    <text x="160" y="390" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1a2a63" style={body}>the seat of tomorrow</text>
  </>
);

const Clay = ({ id }: { id: string }) => (
  <>
    <defs>
      <linearGradient id={`${id}w`} x2="0" y2="1"><stop stopColor="#dce8f0" /><stop offset="1" stopColor="#bfd2df" /></linearGradient>
      <radialGradient id={`${id}b`} cx=".36" cy=".3"><stop stopColor="#ffd9c2" /><stop offset=".7" stopColor="#f0a27c" /><stop offset="1" stopColor="#d98660" /></radialGradient>
      <radialGradient id={`${id}g`} cx=".36" cy=".3"><stop stopColor="#a8dcc4" /><stop offset=".7" stopColor="#6db394" /><stop offset="1" stopColor="#529a7b" /></radialGradient>
      <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" /></filter>
      <filter id={`${id}h`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" /></filter>
    </defs>
    <rect width="320" height="420" fill={`url(#${id}w)`} />
    <path d="M0 322Q160 292 320 322V420H0Z" fill="#a9c0cf" />
    <ellipse cx="166" cy="344" rx="98" ry="13" fill="#4a6a80" fillOpacity=".45" filter={`url(#${id}f)`} />
    <g strokeLinecap="round" strokeLinejoin="round">
      <Chair x={84} y={104} size={1.52} stroke="#2a5078" strokeWidth="25" />
      <Chair x={83} y={101} size={1.52} stroke="#4c7fb3" strokeWidth="22" />
      <Chair x={79} y={95} size={1.52} stroke="#a9cbe9" strokeWidth="5" filter={`url(#${id}h)`} />
    </g>
    <ellipse cx="62" cy="338" rx="34" ry="8" fill="#4a6a80" fillOpacity=".4" filter={`url(#${id}f)`} />
    <circle cx="60" cy="306" r="29" fill={`url(#${id}b)`} />
    <circle cx="258" cy="96" r="38" fill={`url(#${id}g)`} />
    <text x="160" y="396" textAnchor="middle" fontSize="31" fontWeight="800" fill="#1d3a52" style={display}>Halden</text>
  </>
);

const Cyberpunk = ({ id }: { id: string }) => (
  <>
    <defs>
      <linearGradient id={`${id}n`} x2="0" y2="1"><stop stopColor="#07080d" /><stop offset="1" stopColor="#1a0a20" /></linearGradient>
      <pattern id={`${id}l`} width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.4" fill="#000" fillOpacity=".4" /></pattern>
    </defs>
    <rect width="320" height="420" fill={`url(#${id}n)`} />
    <g stroke="#ff5c9e" strokeOpacity=".5">{[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((i) => <path key={i} d={`M${160 + i * 15} 290L${160 + i * 60} 420`} />)}{[290, 300, 315, 337, 368, 410].map((y) => <path key={y} d={`M0 ${y}H320`} />)}</g>
    <g strokeWidth="9" strokeLinejoin="bevel">
      <Chair x={86} y={100} size={1.5} stroke="#ff5c9e" /><Chair x={74} y={96} size={1.5} stroke="#35e0d5" /><Chair x={80} y={98} size={1.5} stroke="#e2ff29" />
    </g>
    <g fill="#35e0d5"><rect x="214" y="150" width="82" height="6" /><rect x="30" y="236" width="50" height="4" /><rect x="244" y="162" width="52" height="3" /></g>
    <text x="24" y="62" fontSize="46" fontWeight="700" fill="#e2ff29" style={display}>HALDEN</text>
    <g fill="#eef2f8" fontSize="11" fontWeight="600" style={display}><text x="25" y="82">UNIT 01 / SEATED</text><text x="296" y="402" textAnchor="end">3.4 KG</text></g>
    <path d="M14 34V14H34M286 14H306V34M306 386V406H286M34 406H14V386" fill="none" stroke="#e2ff29" strokeWidth="2.5" />
    <rect width="320" height="420" fill={`url(#${id}l)`} />
  </>
);

const art: Record<DesignStyleId, (p: { id: string }) => ReactNode> = { minimal: Minimal, swiss: Swiss, editorial: Editorial, retro: Retro, "pop-art": PopArt, y2k: Y2k, clay: Clay, cyberpunk: Cyberpunk };

/** A poster for one style. It brings its own colours and fonts, whatever the page around it is wearing. */
export const StylePoster = ({ look, className }: { look: DesignStyleId; className?: string }) => {
  const id = useId();
  const Art = art[look];
  return (
    <div data-look={look} className={cn("overflow-hidden", className)}>
      <svg viewBox="0 0 320 420" className="block size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><Art id={id} /></svg>
    </div>
  );
};
