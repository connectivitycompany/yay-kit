/* Share-image (Open Graph) artwork, rendered at build time with next/og. */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { BRAND, FAVICON_SVG, SITE_HOST } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (pkg: string, file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", pkg, "files", file));

export async function ogFonts() {
  const [display, body] = await Promise.all([
    font("bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff"),
    font("figtree", "figtree-latin-600-normal.woff"),
  ]);
  return [
    { name: "Bricolage", data: display, weight: 800 as const, style: "normal" as const },
    { name: "Figtree", data: body, weight: 600 as const, style: "normal" as const },
  ];
}

export const faviconDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(FAVICON_SVG)}`;

/** A white die-cut sticker wrapper. */
function Sticker({ children, rotate, style }: { children: ReactNode; rotate: number; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        display: "flex",
        position: "absolute",
        border: "8px solid #fff",
        borderRadius: 26,
        boxShadow: "0 18px 30px -12px rgba(29,26,43,0.35), 0 0 0 1px rgba(29,26,43,0.08)",
        transform: `rotate(${rotate}deg)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: BRAND.cream,
        backgroundImage: `radial-gradient(${BRAND.line} 2px, transparent 2px)`,
        backgroundSize: "28px 28px",
        fontFamily: "Figtree",
        color: BRAND.ink,
      }}
    >
      {children}
    </div>
  );
}

function Brand({ size = 56 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={faviconDataUri} width={size} height={size} alt="" />
      <span style={{ fontFamily: "Bricolage", fontSize: size * 0.62, letterSpacing: -1 }}>YaYKit</span>
    </div>
  );
}

/** The pile of component stickers on the right side of the home image. */
function StickerPile() {
  const bar = (h: number, c: string) => <div style={{ width: 26, height: h, background: c, borderRadius: "6px 6px 0 0" }} />;
  return (
    <div style={{ display: "flex", position: "absolute", right: 0, top: 0, width: 520, height: 630 }}>
      {/* chart */}
      <Sticker rotate={6} style={{ top: 70, right: 70, background: BRAND.paper, padding: "26px 30px", flexDirection: "column", gap: 10 }}>
        <span style={{ fontFamily: "Bricolage", fontSize: 24 }}>Packs sold</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 110, borderBottom: `3px solid ${BRAND.muted}` }}>
          {bar(50, BRAND.tomato)}
          {bar(78, "#2F8FE0")}
          {bar(64, BRAND.tomato)}
          {bar(104, "#2F8FE0")}
          {bar(88, BRAND.tomato)}
        </div>
      </Sticker>
      {/* button */}
      <Sticker rotate={-8} style={{ top: 300, right: 250, background: BRAND.tomato, borderRadius: 999, padding: "22px 44px" }}>
        <span style={{ fontFamily: "Bricolage", fontSize: 40, color: "#fff" }}>Press me</span>
      </Sticker>
      {/* toggle */}
      <Sticker rotate={10} style={{ top: 330, right: 60, background: BRAND.mint, borderRadius: 999, width: 150, height: 82, alignItems: "center", justifyContent: "flex-end", padding: 10 }}>
        <div style={{ width: 54, height: 54, borderRadius: 999, background: "#fff", boxShadow: "0 3px 6px rgba(0,0,0,0.2)" }} />
      </Sticker>
      {/* badge */}
      <Sticker rotate={-14} style={{ top: 445, right: 330, background: BRAND.sun, borderRadius: 14, padding: "10px 22px" }}>
        <span style={{ fontFamily: "Bricolage", fontSize: 34, letterSpacing: 2 }}>NEW!</span>
      </Sticker>
      {/* checkbox */}
      <Sticker rotate={4} style={{ top: 480, right: 110, background: BRAND.paper, borderRadius: 18, padding: "14px 22px", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", width: 40, height: 40, borderRadius: 10, background: BRAND.ink, alignItems: "center", justifyContent: "center" }}>
          <svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <span style={{ fontSize: 28 }}>Accessible</span>
      </Sticker>
      {/* star */}
      <Sticker rotate={-6} style={{ top: 90, right: 400, background: BRAND.berry, borderRadius: 999, width: 96, height: 96, alignItems: "center", justifyContent: "center" }}>
        <svg width="54" height="54" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#fff" /></svg>
      </Sticker>
    </div>
  );
}

export function HomeOg({ count }: { count: number }) {
  return (
    <Frame>
      <StickerPile />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 680, gap: 22 }}>
        <Brand size={64} />
        <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: 92, lineHeight: 0.95, letterSpacing: -4 }}>
          Components that make you say yay
        </div>
        <div style={{ display: "flex", fontSize: 30, color: BRAND.muted, lineHeight: 1.3 }}>
          A free, open-source React UI kit for Next.js, Vite and more.
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 6, width: 640 }}>
          {[`${count}+ components`, "Accessible", "Open source"].map((t, i) => (
            <span
              key={t}
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: 22,
                lineHeight: 1,
                whiteSpace: "nowrap",
                flexShrink: 0,
                padding: "11px 16px",
                borderRadius: 999,
                background: i === 0 ? BRAND.ink : "#fff",
                color: i === 0 ? BRAND.cream : BRAND.ink,
                border: `3px solid ${BRAND.ink}`,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </Frame>
  );
}

export function PageOg({ kicker, title, description, path }: { kicker: string; title: string; description: string; path: string }) {
  const size = title.length > 18 ? 96 : 124;
  return (
    <Frame>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 80px", width: "100%" }}>
        <Brand />
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 900 }}>
          <div style={{ display: "flex" }}>
            <span
              style={{
                display: "flex",
                fontFamily: "Bricolage",
                fontSize: 26,
                letterSpacing: 3,
                textTransform: "uppercase",
                background: BRAND.sun,
                border: "6px solid #fff",
                borderRadius: 14,
                padding: "6px 18px",
                transform: "rotate(-3deg)",
                boxShadow: "0 10px 20px -10px rgba(29,26,43,0.4)",
              }}
            >
              {kicker}
            </span>
          </div>
          <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: size, lineHeight: 0.92, letterSpacing: -4 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 34, color: BRAND.muted, lineHeight: 1.3 }}>{description}</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: BRAND.muted }}>{`${SITE_HOST}${path}`}</div>
      </div>
      <Sticker rotate={12} style={{ top: 60, right: 70, background: BRAND.tomato, borderRadius: 999, width: 150, height: 150, alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "Bricolage", fontSize: 44, color: "#fff" }}>yay!</span>
      </Sticker>
    </Frame>
  );
}
