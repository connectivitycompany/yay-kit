"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

/** One stroke: its path, how it moves, the point it turns around, and its place in the queue. */
type Part = [d: string, move?: string, origin?: string, wait?: number];

const icons = {
  bell: [["M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z", "swing", "12px 4px"], ["M10 21h4", "slide", "12px 21px"]],
  heart: [["M12 20S4 14.8 4 9.2A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 8 1.7C20 14.8 12 20 12 20z", "beat"]],
  star: [["M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z", "hop"]],
  cart: [["M3 4h2.5l2 11h10l2-8H6.3", "roll"], ["M9 20h.01", "roll"], ["M16.5 20h.01", "roll"]],
  trash: [["M4 7h16M9.5 7V4h5v3", "lid", "20px 7px"], ["M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5"]],
  download: [["M12 4v10M8 10.5l4 4 4-4", "drop"], ["M4 16v4h16v-4"]],
  upload: [["M12 15V4M8 8l4-4 4 4", "rise"], ["M4 16v4h16v-4"]],
  send: [["M21 3L10 14M21 3l-6.5 18L10 14l-7-4.5z", "fly"]],
  settings: [["M18.4 10.4L21.1 10.6L21.1 13.4L18.4 13.6L17.7 15.4L19.4 17.4L17.4 19.4L15.4 17.7L13.6 18.4L13.4 21.1L10.6 21.1L10.4 18.4L8.6 17.7L6.6 19.4L4.6 17.4L6.3 15.4L5.6 13.6L2.9 13.4L2.9 10.6L5.6 10.4L6.3 8.6L4.6 6.6L6.6 4.6L8.6 6.3L10.4 5.6L10.6 2.9L13.4 2.9L13.6 5.6L15.4 6.3L17.4 4.6L19.4 6.6L17.7 8.6z", "turn"], ["M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z"]],
  search: [["M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21", "look"]],
  refresh: [["M20 11a8 8 0 0 0-14.3-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4L20 15M20 20v-5h-5", "spin"]],
  lock: [["M8 11V8a4 4 0 0 1 8 0v3", "unlock", "16px 11px"], ["M5.5 11h13v9h-13zM12 14.5v2"]],
  mail: [["M3.5 6h17v12.5h-17z"], ["M3.5 7l8.5 6.5L20.5 7", "draw"]],
  check: [["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"], ["M8 12.2l2.8 2.8L16 9.5", "draw"]],
  close: [["M6 6l12 12", "draw"], ["M18 6L6 18", "draw", undefined, 1]],
  plus: [["M12 5v14M5 12h14", "quarter"]],
  arrow: [["M4 12h15M13 6l6 6-6 6", "nudge"]],
  copy: [["M4 15V4h11", "shift"], ["M9 9h11v11H9z"]],
  eye: [["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", "blink"], ["M12 9.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z", "blink"]],
  home: [["M4 11l8-7 8 7", "drop"], ["M6 10v10h12V10M10 20v-5.5h4V20"]],
  calendar: [["M4 6h16v14H4zM4 10.5h16"], ["M8 3.5v4M16 3.5v4", "rise"], ["M9 15.5l2 2 4-4", "draw"]],
  volume: [["M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"], ["M15 9.5a3.6 3.6 0 0 1 0 5", "draw"], ["M17.5 7a7 7 0 0 1 0 10", "draw", undefined, 1]],
  gift: [["M3.5 8h17v4h-17zM12 8C9 8 7.5 6.5 7.5 5S10 3 12 8c2-5 4.5-4.5 4.5-3S15 8 12 8", "lid", "20px 12px"], ["M5.5 12v8.5h13V12M12 12v8.5"]],
  sparkle: [["M11 5l1.7 5.3L18 12l-5.3 1.7L11 19l-1.7-5.3L4 12l5.3-1.7z", "beat"], ["M19 3v4M17 5h4", "twinkle", "19px 5px"], ["M19 17v4M17 19h4", "twinkle", "19px 19px", 1]],
  menu: [["M4 7h16", "nudge"], ["M4 12h16", "nudge", undefined, 1], ["M4 17h16", "nudge", undefined, 2]],
  chevron: [["M6 9.5l6 6 6-6", "drop"]],
  external: [["M14 4h6v6M20 4l-9 9", "fly"], ["M18 14v6H4V6h6"]],
  link: [["M10 14a4 4 0 0 0 6 .4l3-3a4.1 4.1 0 0 0-5.8-5.8l-1.2 1.2", "shift"], ["M14 10a4 4 0 0 0-6-.4l-3 3a4.1 4.1 0 0 0 5.8 5.8l1.2-1.2"]],
  user: [["M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "hop"], ["M4.5 20.5c.8-4 3.6-6 7.5-6s6.7 2 7.5 6"]],
  users: [["M9 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z", "hop"], ["M2.5 20c.6-3.6 3-5.3 6.5-5.3s5.9 1.7 6.5 5.3"], ["M16 5.3a3.5 3.5 0 0 1 0 6.5M18.5 15c1.7.8 2.7 2.5 3 5", "draw", undefined, 1]],
  message: [["M4 5h16v11.5h-9L6.5 20.5v-4H4z"], ["M8.5 10.8h.01", "hop"], ["M12 10.8h.01", "hop", undefined, 1], ["M15.5 10.8h.01", "hop", undefined, 2]],
  phone: [["M5 4h4l1.8 4.5-2.3 1.6a11.5 11.5 0 0 0 5.4 5.4l1.6-2.3L20 15v4a1.5 1.5 0 0 1-1.6 1.5A15 15 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z", "swing"]],
  clock: [["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"], ["M12 7v5", "spin"], ["M12 12l3.5 2", "quarter"]],
  timer: [["M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z"], ["M10 2.8h4", "drop"], ["M12 13.5V9.8", "spin", "12px 13.5px"]],
  sun: [["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"], ["M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4", "turn"]],
  moon: [["M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z", "swing", "12px 12px"]],
  cloud: [["M7 18.5a4.5 4.5 0 0 1-.4-9 6 6 0 0 1 11.5 1.5 3.8 3.8 0 0 1-.6 7.5z", "slide"]],
  rain: [["M7 14.5a4 4 0 0 1-.3-8 5.8 5.8 0 0 1 11 1.5 3.3 3.3 0 0 1-.4 6.5z"], ["M8 18v2.5", "drop"], ["M12 18.5V21", "drop", undefined, 1], ["M16 18v2.5", "drop", undefined, 2]],
  bolt: [["M13 2.8L5 13.5h6l-1 7.7 8-10.7h-6z", "beat"]],
  flame: [["M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6-4.5-11-3 1.5-4.5 4.5-4 7.5-1.2-.3-2-1.2-2.2-2.5C6.3 10 5.5 12 5.5 14.5A6.5 6.5 0 0 0 12 21z", "beat", "12px 21px"]],
  drop: [["M12 3s6.5 6.8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 9.8 12 3 12 3z", "drop"]],
  leaf: [["M5 19C4 9.5 10 4.5 20 4.5c0 10-5 16-14 13.5", "swing", "5px 20px"], ["M4 21c2-5 5-8 9.5-10.5", "draw"]],
  globe: [["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18"], ["M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18", "draw"]],
  pin: [["M12 21.5S5 15 5 9.8a7 7 0 0 1 14 0C19 15 12 21.5 12 21.5z", "hop"], ["M12 7.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z", "hop"]],
  compass: [["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"], ["M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z", "spin"]],
  truck: [["M2.5 6H14v10.5H2.5zM14 10h4l3.5 3.5v3H14", "roll"], ["M7 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17.5 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z", "roll"]],
  box: [["M4 8.5V20h16V8.5"], ["M2.8 4h18.4v4.5H2.8z", "lid", "21px 8px"], ["M10 12.5h4"]],
  tag: [["M3.5 4h8.3l8.7 8.7-7.8 7.8L4 11.8zM8 8.2h.01", "swing", "5px 5px"]],
  card: [["M2.8 5.5h18.4v13H2.8z"], ["M2.8 10h18.4", "draw"], ["M6.5 14.5h3", "draw", undefined, 1]],
  wallet: [["M3.5 7v12.5h17V8.5H5A1.5 1.5 0 0 1 5 5.5h12"], ["M16.5 14h.01", "beat"]],
  bookmark: [["M6 3.5h12v17l-6-4.5-6 4.5z", "drop"]],
  flag: [["M5 21.5V3.5"], ["M5 4.5c5-3 8 3 14 0v9c-6 3-9-3-14 0", "slide"]],
  file: [["M6 3h8l4.5 4.5V21H6zM14 3v4.5h4.5"], ["M9.5 12.5h5.5", "draw"], ["M9.5 16.5h3.5", "draw", undefined, 1]],
  folder: [["M3.5 19V5h6l2 2.5h9V19z"], ["M3.5 11h17", "drop"]],
  edit: [["M15.5 4.5l4 4L8 20H4v-4z", "look"], ["M13 20h7", "draw"]],
  image: [["M3.5 4.5h17v15h-17z"], ["M8.5 8.5h.01", "rise"], ["M4 17l5-5 4 4 2.5-2.5L20 17.5", "draw"]],
  camera: [["M3.5 7.5H8L9.5 5h5L16 7.5h4.5V19h-17z"], ["M12 9.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z", "beat", "12px 13px"]],
  play: [["M7 4.5l12.5 7.5L7 19.5z", "nudge"]],
  mic: [["M12 3a3 3 0 0 0-3 3v5.5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z", "hop"], ["M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"]],
  music: [["M9 17.5V5.5l11-2v12", "swing", "14px 4px"], ["M6.5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.5 13a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z", "swing", "14px 4px"]],
  wifi: [["M12 19h.01"], ["M8.5 15.5a5 5 0 0 1 7 0", "draw"], ["M5.5 12a9.5 9.5 0 0 1 13 0", "draw", undefined, 1], ["M2.5 8.5a14 14 0 0 1 19 0", "draw", undefined, 2]],
  chart: [["M4 20.5h16"], ["M7 16.5v-4", "rise"], ["M12 16.5v-9", "rise", undefined, 1], ["M17 16.5v-13", "rise", undefined, 2]],
  trend: [["M3.5 17l6-6 4 4 7-8", "draw"], ["M15.5 6.5h5v5", "draw", undefined, 1]],
  bulb: [["M8.5 16a6.5 6.5 0 1 1 7 0v1.5h-7zM10 21h4"], ["M12 1v.01M3 4l.8.8M21 4l-.8.8", "twinkle"]],
  thumb: [["M3.5 10.5H7V20H3.5z"], ["M7 11l4-7.5a2.2 2.2 0 0 1 2.7 2.6L13 9.5h5.8a1.8 1.8 0 0 1 1.8 2.2l-1.6 6.8a2 2 0 0 1-2 1.5H7", "swing", "6px 19px"]],
  smile: [["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"], ["M9 9.5h.01M15 9.5h.01", "blink", "12px 9.5px"], ["M8 14c2 2.8 6 2.8 8 0", "draw"]],
  shield: [["M12 3l7.5 3v5.5c0 4.8-3 8-7.5 9.5-4.5-1.5-7.5-4.7-7.5-9.5V6z"], ["M8.8 12l2.3 2.3 4.3-4.6", "draw"]],
  key: [["M8 11.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 12.7L20 3.7M16.5 7.2l3 3", "look", "8px 15px"]],
  alert: [["M12 3.5L22 20.5H2z"], ["M12 10v4.5M12 17.5h.01", "swing", "12px 14px"]],
  info: [["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"], ["M12 11.5v5M12 7.8h.01", "hop"]],
  filter: [["M4 7h16M4 17h16"], ["M9 4.5v5", "slide", "9px 7px"], ["M15 14.5v5", "slide", "15px 17px", 1]],
  layers: [["M12 3.5l9 4.5-9 4.5L3 8z", "rise"], ["M3 12.5l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"]],
  code: [["M8 7l-5 5 5 5", "draw"], ["M16 7l5 5-5 5", "draw"], ["M13.5 5l-3 14", "draw", undefined, 1]],
  coffee: [["M4.5 10h12v6a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 16zM16.5 11.5H18a2.5 2.5 0 0 1 0 5.5h-1.5"], ["M8.5 6.5v-3", "rise"], ["M12.5 6.5v-3", "rise", undefined, 1]],
  rocket: [["M9.5 14.5C10 9 13.5 4.5 20 4c-.5 6.5-5 10-10.5 10.5zM9.8 11H6l-2 3h5M13 14.2V18l-3 2v-5", "fly"], ["M6.5 17.5L4 20", "draw"]],
  logout: [["M10 4H4.5v16H10"], ["M9.5 12H20M15.5 7.5L20 12l-4.5 4.5", "nudge"]],
} satisfies Record<string, Part[]>;

/**
 * What `filled` tints. Closed shapes tint themselves; these are the exceptions,
 * by part: true = an open outline that still reads as a shape, a path = a
 * better shape than the outline gives.
 */
const fills: Partial<Record<keyof typeof icons, Record<number, true | string>>> = {
  cart: { 0: "M6 7h13.5l-2 8h-10z" },
  trash: { 1: true },
  download: { 1: true },
  upload: { 1: true },
  home: { 1: "M12 4.5L6 9.7V20h12V9.7z" },
  gift: { 1: true },
  external: { 1: "M4 6h14v14H4z" },
  user: { 1: true },
  users: { 1: true },
  leaf: { 0: true },
  box: { 0: true },
  wallet: { 0: "M3.5 8.5h17v11h-17z" },
  flag: { 1: true },
  thumb: { 1: true },
  coffee: { 0: "M4.5 10h12v6a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 16z" },
  logout: { 0: true },
};

export type AnimatedIconName = keyof typeof icons;
export const animatedIconNames = Object.keys(icons) as AnimatedIconName[];

export interface AnimatedIconProps extends Omit<React.ComponentProps<"svg">, "name"> {
  name: AnimatedIconName;
  /** Keep playing, e.g. while something is happening. Otherwise it plays once on hover. */
  playing?: boolean;
  /** Tint the inside with a light wash of the icon's color. Icons made only of lines look the same. */
  filled?: boolean;
  /** Names the icon when it stands alone. Without it, it's decorative. */
  label?: string;
}

/**
 * AnimatedIcon — line icons that act out what they mean. Plays when the icon,
 * or the button or link around it, is hovered or focused from the keyboard.
 */
export function AnimatedIcon({ name, playing = false, filled = false, label, className, ...props }: AnimatedIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-slot="animated-icon"
      data-playing={playing ? "" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("yay-icon size-6 overflow-visible", className)}
      {...props}
    >
      {(icons[name] as Part[]).map(([d, move, origin, wait], i) => {
        const tint = filled ? (fills[name]?.[i] ?? d.includes("z")) : false;
        const act = {
          "data-fx": "",
          "data-move": move,
          style: move ? { transformOrigin: origin ?? "12px 12px", ["--wait" as string]: wait ?? 0 } : undefined,
        };
        return (
          <React.Fragment key={i}>
            {/* its own path, so it moves with the lines but never covers them */}
            {tint ? <path d={tint === true ? d : tint} data-slot="animated-icon-fill" fill="currentColor" fillOpacity={0.3} stroke="none" {...act} /> : null}
            <path d={d} pathLength={move === "draw" ? 1 : undefined} {...act} />
          </React.Fragment>
        );
      })}
    </svg>
  );
}
