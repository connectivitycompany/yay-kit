"use client";

import { useState } from "react";
import { Whiteboard, type WbItem } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const start: WbItem[] = [
  { id: "t", kind: "text", x: 0, y: 0, w: 260, h: 48, text: "Ideas", color: "transparent" },
  { id: "a", kind: "sticky", x: 0, y: 70, w: 180, h: 150, text: "Flower faces 🌼", color: "#fff1a8" },
  { id: "b", kind: "sticky", x: 220, y: 70, w: 180, h: 150, text: "Tiny city map", color: "#cfe5ff" },
  { id: "c", kind: "ellipse", x: 460, y: 90, w: 180, h: 110, text: "Pick one", color: "#e3d8ff" },
  { id: "x", kind: "arrow", from: "b", to: "c" },
];

const Demo = () => {
  const [items, setItems] = useState(start);
  return <Whiteboard className="h-[460px] w-full" label="Ideas board" items={items} onItemsChange={setItems} cursors={[{ id: "s", name: "Sam", x: 300, y: 250, color: "#1f6f6c" }]} />;
};

export const whiteboardDocs: Record<string, ComponentDoc> = {
  whiteboard: {
    importLine: `import { Whiteboard, type WbItem } from "@yaykit/ui";`,
    sections: [{ id: "board", title: "A whiteboard", description: "Pick a tool on the left (or press V S R O T A P), click the board to add, drag to move, double-click to write. Drag empty space to pan; ⌘/Ctrl + scroll to zoom.", code: `const [items, setItems] = useState<WbItem[]>([]);
<Whiteboard label="Retro board" items={items} onItemsChange={setItems} cursors={others} />`, render: () => <Demo />, align: "start" }],
    a11y: [
      "Works without a mouse: Tab between items, arrow keys move (Shift = bigger steps), Enter edits, Delete removes, Esc goes back to the board.",
      "Arrows can be made from the keyboard too: pick the arrow tool, press Enter on one item, then on another.",
      "Every item has a name in words (“Arrow from ‘Went well’ to ‘Actions’”), and the Outline lists everything.",
      "Tool, undo and changes are announced; other people's cursors are decoration and hidden from screen readers.",
    ],
    props: [
      { name: "items / onItemsChange", type: "WbItem[]", description: "Sticky notes, rectangles, ellipses and text ({ x, y, w, h, text, color }), arrows ({ from, to }) and pen drawings ({ points })." },
      { name: "label", type: "string", description: "Names the board." },
      { name: "cursors", type: "{ id; name; x; y; color }[]", description: "Other people's cursors from your realtime backend." },
      { name: "colors", type: "{ name; value }[]", description: "Colours offered for the selected item." },
      { name: "fitOnMount", type: "boolean", default: "true", description: "Zoom to show everything at first." },
    ],
  },
};
