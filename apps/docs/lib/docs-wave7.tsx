"use client";

import { useState } from "react";
import { BlockEditor, CallControls, VideoTile, type Block, type CallControl } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const start: Block[] = [
  { id: "1", type: "h2", text: "Launch checklist" },
  { id: "2", type: "todo", text: "Final homepage copy", checked: true },
  { id: "3", type: "todo", text: "Accessibility pass" },
  { id: "4", type: "p", text: "Type / on an empty line to see every block type." },
  { id: "5", type: "p", text: "" },
];

function EditorDemo() {
  const [b, setB] = useState(start);
  return <BlockEditor className="w-full max-w-2xl" label="Demo page" value={b} onValueChange={setB} />;
}

const feed = (a: string, b: string) => <div style={{ background: `radial-gradient(circle at 50% 35%, ${b}, ${a})` }} />;

function ControlsDemo() {
  const [s, setS] = useState<Partial<Record<CallControl, boolean>>>({ mic: true, camera: true, captions: true });
  const [left, setLeft] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <CallControls state={s} onToggle={(c) => setS((x) => ({ ...x, [c]: !x[c] }))} onLeave={() => setLeft(true)} unread={2} />
      <p role="status" className="m-0 text-sm text-fg-muted">{left ? "You left the call." : `Mic ${s.mic ? "on" : "off"} · camera ${s.camera ? "on" : "off"}${s.hand ? " · hand raised" : ""}`}</p>
    </div>
  );
}

export const wave7Docs: Record<string, ComponentDoc> = {
  "block-editor": {
    importLine: `import { BlockEditor, newBlock, blocksToText } from "@yaykit/ui";`,
    sections: [{ id: "editor", title: "A Notion-style page", description: "Type “/” for the menu, or shortcuts: “# ”, “## ”, “- ”, “1. ”, “[] ”, “> ”, “---”. Enter adds a block; Backspace at the start joins it to the one above.", code: `const [blocks, setBlocks] = useState<Block[]>([newBlock()]);
<BlockEditor label="Launch plan" value={blocks} onValueChange={setBlocks} />`, render: () => <EditorDemo />, align: "start" }],
    a11y: ["Every block is a plain text box labelled with its type (“Heading 2”, “Numbered list 3”), so it works with any screen reader.", "The / menu is a listbox driven with ↑/↓ while focus stays in the text; type changes are announced.", "Dividers are focusable and can be removed with Backspace."],
    props: [
      { name: "value / onValueChange", type: "Block[]", description: "{ id; type; text; checked? }. Types: p, h1, h2, h3, todo, bullet, number, quote, callout, code, divider." },
      { name: "label", type: "string", default: "\"Page\"", description: "Names the editor." },
      { name: "placeholder", type: "string", default: "\"Type '/' for commands\"", description: "Hint in empty blocks." },
      { name: "newBlock() / blocksToText()", type: "functions", description: "Make an empty block; get plain text for search or previews." },
    ],
  },
  "video-tile": {
    importLine: `import { VideoTile } from "@yaykit/ui";`,
    sections: [
      {
        id: "tiles",
        title: "People in a call",
        code: `<VideoTile name="Sam Lee" initials="SL" speaking>
  <video ref={samVideo} autoPlay playsInline />
</VideoTile>
<VideoTile name="Levon" initials="LA" cameraOff muted handRaised />`,
        render: () => (
          <div className="grid w-full max-w-2xl grid-cols-2 gap-3">
            <VideoTile name="Sam Lee" initials="SL" tone="sky" speaking>{feed("#1f6f6c", "#8fcfcb")}</VideoTile>
            <VideoTile name="Mia Chen" initials="MC" tone="berry" muted>{feed("#7b2d3b", "#e8a0ae")}</VideoTile>
            <VideoTile name="Levon Avagyan" initials="LA" tone="mint" cameraOff handRaised />
            <VideoTile name="Ani Martirosyan" initials="AM" tone="tomato" you>{feed("#4d6b00", "#a4c639")}</VideoTile>
          </div>
        ),
      },
    ],
    a11y: ["Each tile is a named group that says the state in words: “Levon Avagyan, camera off, hand raised”.", "Speaking is a ring plus moving bars; muted is a crossed-out mic — never colour alone.", "The bars stop moving with reduced motion."],
    props: [
      { name: "name / initials / tone", type: "string", description: "Who, and the avatar when the camera is off." },
      { name: "muted / cameraOff / speaking / handRaised / you", type: "boolean", description: "State." },
      { name: "label", type: "string", description: "Replaces the name, e.g. “Your screen”." },
      { name: "children", type: "ReactNode", description: "The video element." },
    ],
  },
  "call-controls": {
    importLine: `import { CallControls } from "@yaykit/ui";`,
    sections: [{ id: "controls", title: "The call toolbar", description: "Tab into it once, then ←/→ between buttons.", code: `<CallControls state={{ mic, camera, screen, hand, captions, chat }} onToggle={toggle} onLeave={leave} unread={2} />`, render: () => <ControlsDemo /> }],
    a11y: ["A toolbar with one Tab stop and arrow keys.", "Every button says what it will do next (“Mute microphone”) and is a toggle with aria-pressed.", "Mic and camera turn red and change icon when off; the chat button says how many are unread."],
    props: [
      { name: "state", type: "Partial<Record<control, boolean>>", description: "Which are on. Controls: mic, camera, screen, hand, captions, chat, people." },
      { name: "onToggle / onLeave", type: "(control) => void / () => void", description: "Handlers." },
      { name: "controls", type: "CallControl[]", description: "Which buttons, in order." },
      { name: "unread", type: "number", description: "Badge on Chat." },
    ],
  },
};
