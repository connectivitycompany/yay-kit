/** Starting boards. Swap for your realtime store (Liveblocks, Yjs, your API). */
import type { WbItem } from "@yaykit/ui";

export const KEY = "sketchpad-board";

const sticky = (id: string, x: number, y: number, text: string, color: string): WbItem => ({ id, kind: "sticky", x, y, w: 180, h: 150, text, color });
const head = (id: string, x: number, text: string): WbItem => ({ id, kind: "text", x, y: 0, w: 260, h: 48, text, color: "transparent" });

export const boards: Record<string, { name: string; items: WbItem[] }> = {
  retro: {
    name: "Sprint retro",
    items: [
      head("h1", 0, "😊 Went well"),
      head("h2", 440, "🤔 To improve"),
      head("h3", 880, "✅ Actions"),
      sticky("s1", 0, 70, "1,000 orders in one week!", "#c9efd7"),
      sticky("s2", 0, 240, "New board view shipped on time", "#c9efd7"),
      sticky("s3", 0, 410, "Great feedback on the holo pack", "#c9efd7"),
      sticky("s4", 440, 70, "Print files changed too late", "#ffd3dc"),
      sticky("s5", 440, 240, "Too many meetings on Monday", "#ffd3dc"),
      sticky("s6", 440, 410, "Checkout bug found by a customer", "#ffd3dc"),
      sticky("s7", 880, 70, "Lock print files 3 days before", "#fff1a8"),
      sticky("s8", 880, 410, "Add checkout to the test list", "#fff1a8"),
      { id: "a1", kind: "arrow", from: "s4", to: "s7" },
      { id: "a2", kind: "arrow", from: "s6", to: "s8" },
    ],
  },
  brainstorm: {
    name: "Brainstorm",
    items: [
      { id: "c", kind: "ellipse", x: 300, y: 180, w: 240, h: 140, text: "New sticker ideas for spring", color: "#e3d8ff" },
      sticky("b1", 0, 0, "Flower faces 🌼", "#fff1a8"),
      sticky("b2", 640, 0, "Tiny city map", "#cfe5ff"),
      sticky("b3", 0, 380, "Cats doing yoga", "#ffd3dc"),
      sticky("b4", 640, 380, "Glow-in-the-dark moon", "#c9efd7"),
      { id: "x1", kind: "arrow", from: "c", to: "b1" },
      { id: "x2", kind: "arrow", from: "c", to: "b2" },
      { id: "x3", kind: "arrow", from: "c", to: "b3" },
      { id: "x4", kind: "arrow", from: "c", to: "b4" },
    ],
  },
  blank: { name: "Blank board", items: [] },
};

/** Where Sam's and Mia's cursors wander, in board coordinates. */
export const paths: Record<string, [number, number][]> = {
  sam: [[120, 140], [200, 320], [520, 120], [560, 480], [300, 300], [140, 470]],
  mia: [[960, 140], [1000, 470], [760, 330], [620, 160], [900, 60], [1040, 260]],
};
