"use client";

import { useEffect, useState } from "react";
import {
  ActionBar,
  Attachment,
  Avatar,
  AvatarFallback,
  Button,
  Checkbox,
  ConfettiButton,
  Flex,
  Input,
  Listbox,
  Marker,
  Message,
  MessageScroller,
  PeelReveal,
  Prose,
  Questionnaire,
  Stamp,
  Sticker,
  Trace,
  TreeView,
  confetti,
  toast,
  type QuestionnaireAnswers,
  type TraceStep,
  type TreeNode,
} from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const ChatDemo = () => {
  const [messages, setMessages] = useState([
    { id: 1, me: false, text: "Your pack is printed! Want holo or matte for the next one?" },
    { id: 2, me: true, text: "Holo, obviously ✨" },
  ]);
  const [draft, setDraft] = useState("");
  function send() {
    if (!draft.trim()) return;
    const text = draft.trim();
    setMessages((m) => [...m, { id: Date.now(), me: true, text }]);
    setDraft("");
    setTimeout(() => setMessages((m) => [...m, { id: Date.now() + 1, me: false, text: "Yay! Adding it to your cart." }]), 900);
  }
  return (
    <div className="flex h-[26rem] w-full max-w-lg flex-col overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-sunken shadow-sticker">
      <MessageScroller label="Chat with Sticker Studio" className="flex-1">
        <Marker>Today</Marker>
        {messages.map((m, i) => (
          <div key={m.id} className="flex flex-col gap-3">
            {i === messages.length - 1 && !m.me && messages.length > 2 ? <Marker tone="new">New</Marker> : null}
            <Message
              side={m.me ? "end" : "start"}
              avatar={m.me ? undefined : <Avatar size="sm"><AvatarFallback tone="mint">SS</AvatarFallback></Avatar>}
              author={m.me ? undefined : "Sticker Studio"}
            >
              {m.text}
            </Message>
          </div>
        ))}
      </MessageScroller>
      <form
        className="flex gap-2 border-t-2 border-dashed border-line bg-surface p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Input aria-label="Message" placeholder="Say something nice…" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <Button type="submit">Send</Button>
      </form>
    </div>
  );
};

const TraceDemo = () => {
  const [steps, setSteps] = useState<TraceStep[]>([
    { id: "a", title: "Read your request", status: "done", duration: "0.1 s", detail: "“Make me a cat sticker pack”" },
    { id: "b", title: "Search the sticker library", status: "running" },
    { id: "c", title: "Pick 12 designs", status: "pending" },
    { id: "d", title: "Build the pack", status: "pending" },
  ]);
  useEffect(() => {
    const t = setInterval(() => {
      setSteps((s) => {
        const i = s.findIndex((x) => x.status === "running");
        if (i < 0) return s.map((x, k) => ({ ...x, status: k === 0 ? "done" : k === 1 ? "running" : "pending", duration: k === 0 ? "0.1 s" : undefined }));
        return s.map((x, k) =>
          k === i ? { ...x, status: "done", duration: `${(0.4 + k * 0.3).toFixed(1)} s`, detail: x.detail ?? `step ${k + 1}: ok` } : k === i + 1 ? { ...x, status: "running" } : x,
        );
      });
    }, 1400);
    return () => clearInterval(t);
  }, []);
  return <Trace steps={steps} className="w-full max-w-md" />;
};

const ActionBarDemo = () => {
  const items = ["Smug cats", "Tiny cacti", "Pizza party", "Sleepy foxes"];
  const [sel, setSel] = useState<string[]>(["Smug cats", "Pizza party"]);
  return (
    <div className="flex w-full flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {items.map((it) => (
          <li key={it} className="flex items-center gap-3 rounded-[14px] border-2 border-line bg-surface px-3 py-2">
            <Checkbox id={`ab-${it}`} checked={sel.includes(it)} onCheckedChange={(v) => setSel((s) => (v ? [...s, it] : s.filter((x) => x !== it)))} />
            <label htmlFor={`ab-${it}`} className="font-display font-bold">{it}</label>
          </li>
        ))}
      </ul>
      <ActionBar inline open={sel.length > 0} title={`${sel.length} selected`} onClose={() => setSel([])}>
        <Button size="sm" variant="paper" onClick={() => toast(`Moved ${sel.length}`)}>Move</Button>
        <Button size="sm" variant="sunny" onClick={() => toast(`Duplicated ${sel.length}`)}>Duplicate</Button>
        <Button size="sm" onClick={() => { toast.danger(`Deleted ${sel.length}`); setSel([]); }}>Delete</Button>
      </ActionBar>
    </div>
  );
};

const tree: TreeNode[] = [
  {
    id: "animals",
    label: "Animals",
    icon: "📁",
    children: [
      { id: "cats", label: "Cats", icon: "🐱", children: [{ id: "smug", label: "Smug cat" }, { id: "sleepy", label: "Sleepy cat" }] },
      { id: "foxes", label: "Foxes", icon: "🦊" },
      { id: "otters", label: "Otters", icon: "🦦" },
    ],
  },
  { id: "food", label: "Food", icon: "📁", children: [{ id: "pizza", label: "Pizza", icon: "🍕" }, { id: "tacos", label: "Tacos", icon: "🌮" }] },
  { id: "plants", label: "Plants", icon: "📁", children: [{ id: "cacti", label: "Cacti", icon: "🌵" }] },
  { id: "readme", label: "Read me.txt", icon: "📄" },
];

export const batch10Docs: Record<string, ComponentDoc> = {
  sticker: {
    importLine: `import { Sticker } from "@yaykit/ui";`,
    sections: [
      {
        id: "shapes",
        title: "Shapes, tilt and peel",
        description: "Hover the peel stickers — a corner curls up.",
        code: `<Sticker tilt="left" peel>…</Sticker>
<Sticker shape="circle" edge="thin">…</Sticker>`,
        render: () => (
          <Flex gap={8} align="center" wrap justify="center">
            <Sticker tilt="left" peel className="bg-primary px-7 pb-5 pt-4 font-display text-3xl font-extrabold tracking-[-0.03em] text-on-primary">yay!</Sticker>
            <Sticker shape="circle" peel className="grid size-28 place-items-center bg-accent text-on-accent">
              <svg viewBox="0 0 24 24" className="size-12" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
              </svg>
            </Sticker>
            <Sticker shape="pill" tilt="right" edge="thin" className="bg-success px-5 py-2 font-display font-extrabold text-on-success">fresh</Sticker>
            <Sticker peel tilt="right" className="w-48">
              <div aria-hidden="true" className="grid h-20 place-items-center rounded-t-[16px] bg-[linear-gradient(135deg,var(--yay-color-accent),var(--yay-color-primary))] text-3xl">🌿</div>
              <div className="flex flex-col gap-0.5 p-4">
                <p className="m-0 font-display font-extrabold">Any content</p>
                <p className="m-0 text-sm leading-snug text-fg-muted">Wrap a photo, a card, a whole section.</p>
              </div>
            </Sticker>
          </Flex>
        ),
      },
    ],
    a11y: ["Purely visual — the content inside keeps its own semantics.", "The peel lift turns off under reduced motion."],
    props: [
      { name: "shape", type: `"rounded" | "circle" | "pill"`, default: `"rounded"`, description: "Outline." },
      { name: "edge", type: `"thin" | "thick"`, default: `"thick"`, description: "White border width." },
      { name: "tilt", type: `"none" | "left" | "right"`, default: `"none"`, description: "Resting angle." },
      { name: "peel", type: "boolean", default: "false", description: "Lift and curl a corner on hover." },
    ],
  },

  confetti: {
    importLine: `import { confetti, ConfettiButton } from "@yaykit/ui";`,
    sections: [
      {
        id: "burst",
        title: "Celebrate",
        description: "Little sticker pieces burst out and fall. Nothing happens for people who prefer reduced motion.",
        code: `<ConfettiButton>Publish pack</ConfettiButton>

// or from anywhere:
confetti({ x, y, count: 50 });`,
        render: () => (
          <Flex gap={4} wrap justify="center">
            <ConfettiButton onClick={() => toast.success("Pack published. Yay!")}>Publish pack</ConfettiButton>
            <Button variant="paper" tilt="right" onClick={() => confetti({ count: 80, spread: 320 })}>Big burst</Button>
          </Flex>
        ),
      },
    ],
    a11y: ["Pieces are aria-hidden and removed after ~2 seconds.", "Skipped entirely under prefers-reduced-motion — pair it with a toast so the success is still announced."],
    props: [
      { name: "x / y", type: "number (px)", description: "Burst origin (ConfettiButton uses its centre)." },
      { name: "count", type: "number", default: "36", description: "Number of pieces." },
      { name: "spread", type: "number (px)", default: "220", description: "How far they fly." },
      { name: "colors", type: "string[]", description: "Piece colours (YaYKit's by default)." },
    ],
    propsFor: "confetti(options)",
  },

  stamp: {
    importLine: `import { Stamp } from "@yaykit/ui";`,
    sections: [
      {
        id: "tones",
        title: "Rubber stamps",
        description: "Thumped onto the page when they appear, with a worn-ink texture.",
        code: `<Stamp tone="approved">Approved</Stamp>
<Stamp tone="sold" angle="right">Sold out</Stamp>`,
        render: () => (
          <Flex gap={10} wrap justify="center" align="center" className="py-4">
            <Stamp tone="approved">Approved</Stamp>
            <Stamp tone="rejected" angle="right">Rejected</Stamp>
            <Stamp tone="sold" size="lg">Sold out</Stamp>
            <Stamp tone="new" size="sm" angle="none">New</Stamp>
            <Stamp tone="draft" angle="right">Draft</Stamp>
          </Flex>
        ),
      },
    ],
    a11y: ["Plain text, read as written.", "The thump animation is skipped under reduced motion."],
    props: [
      { name: "tone", type: `"approved" | "rejected" | "sold" | "new" | "draft"`, default: `"approved"`, description: "Ink colour." },
      { name: "size", type: `"sm" | "md" | "lg"`, default: `"md"`, description: "Size." },
      { name: "angle", type: `"left" | "right" | "none"`, default: `"left"`, description: "Rotation." },
      { name: "animate", type: "boolean", default: "true", description: "Thump in on mount." },
    ],
  },

  "peel-reveal": {
    importLine: `import { PeelReveal } from "@yaykit/ui";`,
    sections: [
      {
        id: "coupon",
        title: "Peel for a prize",
        code: `<PeelReveal cover="Peel for a surprise">
  <p>Your code: <Code>YAY-42</Code></p>
</PeelReveal>`,
        render: () => (
          <PeelReveal cover="Peel for a surprise ✨" onReveal={() => confetti({ count: 40 })} className="w-72">
            <div className="flex flex-col items-center gap-2">
              <Stamp tone="new" size="sm" angle="none">You won</Stamp>
              <p className="font-display text-2xl font-extrabold">20% off</p>
              <p className="font-mono text-sm">Code: YAY-42</p>
            </div>
          </PeelReveal>
        ),
      },
    ],
    a11y: [
      "The cover is a button (“Peel to reveal”); Enter or Space peels it.",
      "Hidden content is invisible to everyone until revealed; then focus moves to it.",
      "Under reduced motion it reveals instantly, without the peel animation.",
    ],
    props: [
      { name: "children", type: "ReactNode", description: "The hidden content." },
      { name: "cover", type: "ReactNode", default: `"Peel me"`, description: "Printed on the sticker." },
      { name: "peelLabel", type: "string", default: `"Peel to reveal"`, description: "Button name." },
      { name: "revealed / defaultRevealed / onReveal", type: "boolean / boolean / () => void", description: "State." },
    ],
  },

  message: {
    importLine: `import { Message } from "@yaykit/ui";`,
    sections: [
      {
        id: "chat",
        title: "A conversation",
        description: "Type a message and press Send — the reply sticks to the bottom.",
        code: `<Message author="Sticker Studio" avatar={<Avatar>…</Avatar>}>Your pack is printed!</Message>
<Message side="end">Holo, obviously ✨</Message>`,
        render: () => <ChatDemo />,
      },
    ],
    a11y: ["Each message is an <article>; author and time are text, not just position or colour.", "Your own messages sit on the end side and flip in RTL."],
    props: [
      { name: "side", type: `"start" | "end"`, default: `"start"`, description: "end = from the current user." },
      { name: "author / avatar / meta", type: "ReactNode", description: "Around the bubble." },
      { name: "tone", type: `"paper" | "sunny" | "mint" | "ink"`, description: "Bubble colour." },
    ],
  },

  "message-scroller": {
    importLine: `import { MessageScroller } from "@yaykit/ui";`,
    sections: [
      {
        id: "log",
        title: "Sticks to the newest message",
        description: "Scroll up and send a message: a “New messages” sticker appears instead of yanking you down.",
        code: `<MessageScroller label="Chat with Sticker Studio">
  {messages.map((m) => <Message key={m.id}>…</Message>)}
</MessageScroller>`,
        render: () => <ChatDemo />,
      },
    ],
    a11y: ["role=\"log\" with a name — new messages are announced politely.", "Keyboard users can focus and scroll it."],
    props: [{ name: "label", type: "string", description: "Required. Names the log." }, { name: "jumpLabel", type: "string", default: `"New messages"`, description: "Jump button text." }],
  },

  attachment: {
    importLine: `import { Attachment } from "@yaykit/ui";`,
    sections: [
      {
        id: "states",
        title: "Done, uploading, failed",
        code: `<Attachment name="summer-sheet.png" size={1_240_000} />
<Attachment name="cut-file.svg" progress={64} />
<Attachment name="huge.mov" error="Too big (max 25 MB)" />`,
        align: "start",
        render: () => (
          <div className="flex w-full flex-col gap-3">
            <Attachment name="summer-sheet.png" size={1_240_000} actions={<Button size="sm" variant="ghost">Open</Button>} />
            <Attachment name="cut-file.svg" progress={64} />
            <Attachment name="huge.mov" error="Too big (max 25 MB)" />
          </div>
        ),
      },
    ],
    a11y: ["Upload progress is a named progressbar.", "Errors show an icon and words, not just red."],
    props: [
      { name: "name", type: "string", description: "Required." },
      { name: "size", type: "number (bytes)", description: "Formatted for the locale." },
      { name: "preview", type: "string", description: "Thumbnail URL." },
      { name: "progress", type: "number", description: "0–100 while uploading." },
      { name: "error / actions", type: "string / ReactNode", description: "Failure message, buttons." },
    ],
  },

  marker: {
    importLine: `import { Marker } from "@yaykit/ui";`,
    sections: [
      {
        id: "markers",
        title: "Dates and new messages",
        code: `<Marker>Today</Marker>
<Marker tone="new">New messages</Marker>`,
        align: "start",
        render: () => (
          <div className="flex w-full flex-col gap-6">
            <Marker>Yesterday</Marker>
            <Marker tone="new">New messages</Marker>
            <Marker tone="info">Amy joined</Marker>
          </div>
        ),
      },
    ],
    a11y: ["role=\"separator\" named by its text."],
    props: [{ name: "tone", type: `"date" | "new" | "info"`, default: `"date"`, description: "Style." }],
  },

  questionnaire: {
    importLine: `import { Questionnaire } from "@yaykit/ui";`,
    sections: [
      {
        id: "flow",
        title: "Three quick questions",
        code: `<Questionnaire
  questions={[
    { id: "finish", title: "Which finish?", type: "single", options: […] },
    { id: "extras", title: "Any extras?", type: "multiple", options: […] },
    { id: "note", title: "Anything else?", type: "text", required: false },
  ]}
  onComplete={(answers) => save(answers)}
/>`,
        align: "start",
        render: () => (
          <Questionnaire
            className="max-w-xl"
            onComplete={(a: QuestionnaireAnswers) => {
              confetti({ count: 40 });
              toast.success("Thanks!", { description: JSON.stringify(a) });
            }}
            questions={[
              { id: "finish", title: "Which finish do you like?", type: "single", options: [{ value: "matte", label: "Matte", description: "Soft, no glare" }, { value: "holo", label: "Holographic", description: "Rainbow shine" }] },
              { id: "extras", title: "Any extras?", description: "Pick as many as you like.", type: "multiple", options: [{ value: "gift", label: "Gift wrap" }, { value: "eco", label: "Plastic-free" }, { value: "sample", label: "Free sample" }] },
              { id: "note", title: "Anything else we should know?", type: "text", required: false },
            ]}
          />
        ),
      },
    ],
    a11y: [
      "One question at a time with a named progress bar (“Question 2 of 3”).",
      "Moving between steps puts focus on the new question's heading.",
      "Next stays disabled until a required question is answered.",
    ],
    props: [
      { name: "questions", type: "{ id, title, description?, type, options?, required? }[]", description: "Required." },
      { name: "onComplete", type: "(answers) => void", description: "Called on Finish." },
      { name: "labels", type: "{ back?, next?, finish?, progress? }", description: "Translate." },
    ],
  },

  trace: {
    importLine: `import { Trace } from "@yaykit/ui";`,
    sections: [
      {
        id: "agent",
        title: "What the assistant did",
        description: "Live: steps finish one by one. Click a finished step to see its details.",
        code: `<Trace
  steps={[
    { id: "1", title: "Read your request", status: "done", duration: "0.1 s", detail: "…" },
    { id: "2", title: "Search the library", status: "running" },
    { id: "3", title: "Build the pack", status: "pending" },
  ]}
/>`,
        align: "start",
        render: () => <TraceDemo />,
      },
    ],
    a11y: ["An ordered list; each step's status is spoken (“Done”, “Running”), not just shown by colour or icon.", "Details are collapsible buttons with aria-expanded."],
    props: [
      { name: "steps", type: "{ id, title, status, duration?, detail? }[]", description: "Required." },
      { name: "statusLabels", type: "{ pending?, running?, done?, error? }", description: "Translate statuses." },
    ],
  },

  listbox: {
    importLine: `import { Listbox } from "@yaykit/ui";`,
    sections: [
      {
        id: "single",
        title: "Pick one / pick many",
        description: "Focus a list, then use arrows, Space and type-to-jump.",
        code: `<Listbox label="Finish" options={finishes} value={finish} onValueChange={setFinish} />
<Listbox label="Extras" multiple options={extras} />`,
        render: () => (
          <Flex gap={6} wrap justify="center" align="start">
            <Listbox
              label="Finish"
              defaultValue="glossy"
              className="w-56"
              options={[
                { value: "matte", label: "Matte", description: "Soft, no glare" },
                { value: "glossy", label: "Glossy", description: "Bright and shiny" },
                { value: "clear", label: "Clear", description: "Sold out", disabled: true },
                { value: "holo", label: "Holographic", description: "Rainbow shine" },
              ]}
            />
            <Listbox
              label="Extras"
              multiple
              defaultValue={["gift"]}
              className="w-56"
              options={[
                { value: "gift", label: "Gift wrap" },
                { value: "eco", label: "Plastic-free" },
                { value: "sample", label: "Free sample" },
                { value: "card", label: "Hand-written card" },
              ]}
            />
          </Flex>
        ),
      },
    ],
    a11y: [
      "role=\"listbox\" (with aria-multiselectable for many) and options with aria-selected.",
      "One Tab stop; the active option is announced via aria-activedescendant.",
      "Disabled options are skipped; typing jumps to a match.",
    ],
    props: [
      { name: "options", type: "{ value, label, description?, disabled? }[]", description: "Required." },
      { name: "multiple", type: "boolean", default: "false", description: "Allow several." },
      { name: "value / defaultValue / onValueChange", type: "string | string[]", description: "Selection." },
      { name: "label", type: "string", description: "Accessible name." },
    ],
  },

  "tree-view": {
    importLine: `import { TreeView } from "@yaykit/ui";`,
    sections: [
      {
        id: "folders",
        title: "Sticker folders",
        description: "Arrows move, → opens, ← closes or goes up, * opens all siblings, letters jump.",
        code: `<TreeView label="Sticker folders" nodes={tree} defaultExpanded={["animals"]} onSelect={(id) => open(id)} />`,
        align: "start",
        render: () => (
          <TreeView
            label="Sticker folders"
            nodes={tree}
            defaultExpanded={["animals"]}
            defaultSelected="cats"
            onSelect={(_, n) => toast(`Opened ${n.label}`)}
            className="w-full max-w-xs rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-3 shadow-sticker"
          />
        ),
      },
    ],
    a11y: [
      "The ARIA tree pattern: treeitems with aria-level, aria-setsize, aria-posinset and aria-expanded.",
      "One Tab stop; arrow keys follow RTL; selection is aria-selected and shown by the highlighter plus bold text.",
    ],
    props: [
      { name: "nodes", type: "{ id, label, icon?, children?, disabled? }[]", description: "Required." },
      { name: "label", type: "string", description: "Required. Accessible name." },
      { name: "selected / defaultSelected / onSelect", type: "string / string / (id, node) => void", description: "Selection." },
      { name: "expanded / defaultExpanded / onExpandedChange", type: "string[]", description: "Open folders." },
    ],
  },

  "action-bar": {
    importLine: `import { ActionBar } from "@yaykit/ui";`,
    sections: [
      {
        id: "selection",
        title: "Act on a selection",
        description: "Tick some packs: the bar appears. Tab reaches it once, arrows move between its buttons, Escape clears.",
        code: `<ActionBar open={selected.length > 0} title={\`\${selected.length} selected\`} onClose={clear}>
  <Button size="sm" variant="paper">Move</Button>
  <Button size="sm">Delete</Button>
</ActionBar>`,
        align: "start",
        render: () => <ActionBarDemo />,
      },
    ],
    a11y: ["role=\"toolbar\" with roving focus.", "The count is announced politely when it changes.", "Normally fixed to the bottom of the screen; use inline to place it yourself."],
    props: [
      { name: "open", type: "boolean", description: "Required." },
      { name: "title", type: "ReactNode", description: "e.g. \"3 selected\"." },
      { name: "onClose", type: "() => void", description: "Shows the × and handles Escape." },
      { name: "inline", type: "boolean", default: "false", description: "Render in place instead of fixed." },
    ],
  },

  prose: {
    importLine: `import { Prose } from "@yaykit/ui";`,
    sections: [
      {
        id: "article",
        title: "Long-form content",
        description: "For Markdown or CMS output you don't control.",
        code: `<Prose dangerouslySetInnerHTML={{ __html: html }} />`,
        align: "start",
        render: () => (
          <Prose>
            <p>Stickers last for years if you treat them right. Here&rsquo;s the short version.</p>
            <h2>Before you stick</h2>
            <p>Clean the surface with a little <strong>rubbing alcohol</strong> and let it dry. Dust is the enemy of <a href="#article">good adhesion</a>.</p>
            <ul>
              <li>Peel slowly from one corner</li>
              <li>Press from the centre outwards</li>
              <li>Wait 24 hours before washing</li>
            </ul>
            <blockquote>Every laptop deserves at least one smug cat.</blockquote>
            <h3>Removing old stickers</h3>
            <ol>
              <li>Warm it with a hair dryer for 20 seconds</li>
              <li>Lift the edge with a fingernail</li>
            </ol>
            <hr />
            <p>Need help? Run <code>pnpm yay --help</code> or write to us.</p>
          </Prose>
        ),
      },
    ],
    a11y: ["Doesn't change semantics — your headings, lists and links stay what they are.", "Comfortable line length (~68 characters) and line height."],
    props: [{ name: "asChild", type: "boolean", description: "Style your own element (e.g. <article>)." }],
  },
};
