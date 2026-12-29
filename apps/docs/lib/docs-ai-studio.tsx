"use client";

import { useEffect, useState } from "react";
import { AgentCrew, AgentPlan, AnswerActions, AssistantDock, Button, DictationBar, MemoryList, Message, PictureMaker, PromptBlanks, PromptInput, SegmentedControl, SourceList, SureText, TonePad, VoiceOrb, toast, type CrewAgent, type MemoryItem, type PlanStep, type Tone, type VoiceOrbState } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const from = (names: string) => `import { ${names} } from "@yaykit/ui";`;
const labels = { name: "labels", type: "{ … }", description: "Every word it shows, to change or translate." };

/** A made-up voice: loud on the words, quiet in between. */
const useVoice = (on: boolean) => {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => { const t = Date.now() / 1000; setLevel(Math.max(0.04, Math.abs(Math.sin(t * 7.3) * Math.sin(t * 2.1)) * (0.6 + 0.4 * Math.sin(t * 17)))); }, 80);
    return () => { clearInterval(id); setLevel(0); };
  }, [on]);
  return level;
};

export const OrbDemo = () => {
  const [state, setState] = useState<VoiceOrbState>("listening");
  const level = useVoice(state === "listening" || state === "speaking");
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <VoiceOrb state={state} level={level} />
      <SegmentedControl aria-label="What it's doing" value={state} onValueChange={(v) => setState(v as VoiceOrbState)} options={[{ value: "idle", label: "Idle" }, { value: "listening", label: "Listen" }, { value: "thinking", label: "Think" }, { value: "speaking", label: "Speak" }]} />
    </div>
  );
};

const said = "Remind me to water the plants when I get home, and ask Mia for the spare key".split(" ");
export const DictationDemo = () => {
  const [on, setOn] = useState(false), [n, setN] = useState(0), level = useVoice(on);
  useEffect(() => { if (!on) return; const id = setInterval(() => setN((x) => Math.min(said.length, x + 1)), 340); return () => clearInterval(id); }, [on]);
  return <DictationBar listening={on} level={level} text={said.slice(0, n).join(" ")} onStart={() => { setN(0); setOn(true); }} onStop={() => setOn(false)} onCancel={() => { setOn(false); setN(0); }} />;
};

const trip: PlanStep[] = [
  { id: "dates", title: "Find a weekend you're all free", detail: "Looks at three calendars" },
  { id: "train", title: "Compare trains to Porto" },
  { id: "hotel", title: "Hold a room for two nights", detail: "Free to cancel until Thursday" },
  { id: "tell", title: "Write to the group", detail: "You get to read it first" },
];
export const PlanDemo = () => {
  const [ids, setIds] = useState<string[] | null>(null), [at, setAt] = useState(0);
  useEffect(() => { if (!ids || at >= ids.length) return; const id = setTimeout(() => setAt(at + 1), 1500); return () => clearTimeout(id); }, [ids, at]);
  const steps = trip.map((s) => { const i = ids?.indexOf(s.id) ?? -1; return { ...s, status: !ids ? undefined : i < 0 ? ("skipped" as const) : i < at ? ("done" as const) : i === at ? ("doing" as const) : ("todo" as const) }; });
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <AgentPlan title="A weekend in Porto" steps={steps} started={Boolean(ids)} onStart={(k) => { setIds(k); setAt(0); }} onStop={() => setIds(null)} />
      {ids && at >= ids.length ? <Button size="sm" variant="ghost" onClick={() => setIds(null)}>Start over</Button> : null}
    </div>
  );
};

const crew: CrewAgent[] = [
  { id: "ada", name: "Bookkeeper", job: "Matching 212 receipts", status: "working", progress: 64 },
  { id: "ben", name: "Shopkeeper", job: "Reordering paper cups", status: "waiting", note: "The usual cups went up by €8. Order them anyway?" },
  { id: "cy", name: "Proofreader", job: "The spring menu", status: "done" },
  { id: "dot", name: "Researcher", job: "Three bakeries nearby", status: "stuck", note: "One of the sites needs a login." },
];
export const CrewDemo = () => {
  const [agents, setAgents] = useState(crew);
  return <AgentCrew agents={agents} onOpen={(id) => { const a = agents.find((x) => x.id === id)!; if (a.status === "waiting" || a.status === "stuck") setAgents(agents.map((x) => (x.id === id ? { ...x, status: "working", note: undefined, progress: 10 } : x))); else toast(`${a.name} would open here.`); }} />;
};

const Scene = ({ sky, sun, hill, roof }: { sky: string; sun: number; hill: string; roof: string }) => <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A small house on a hill"><path d="M0 0h200v200H0z" fill={sky} /><circle cx={sun} cy="52" r="24" fill="#ffe9b0" /><path d="M0 150q100-70 200 0v50H0z" fill={hill} /><path d="M78 84h46v36H78z" fill="#fff6e6" /><path d="M70 86l31-28 31 28z" fill={roof} /><path d="M94 98h14v22H94z" fill={roof} /></svg>;
const houses = [
  { id: "a", label: "Morning", picture: <Scene sky="#bfe0ea" sun={46} hill="#6fa35c" roof="#c2492f" /> },
  { id: "b", label: "Evening", picture: <Scene sky="#f0a067" sun={158} hill="#4f7d58" roof="#7c3550" /> },
  { id: "c", label: "Night", picture: <Scene sky="#2c3560" sun={150} hill="#2d5a4d" roof="#d98e3f" /> },
  { id: "d", label: "Winter", picture: <Scene sky="#dbe4ee" sun={60} hill="#f7f8fa" roof="#3e6f8f" /> },
];
export const PictureDemo = () => {
  const [p, setP] = useState(0), [on, setOn] = useState(true), [pick, setPick] = useState("");
  useEffect(() => { if (!on || p >= 100) return; const id = setTimeout(() => setP(Math.min(100, p + 4)), 180); return () => clearTimeout(id); }, [on, p]);
  const again = () => { setPick(""); setP(0); setOn(true); };
  return <PictureMaker prompt="A small house on a hill, cut out of paper" progress={on ? p : 100} pictures={houses} value={pick} onPick={setPick} onAgain={again} onStop={() => setOn(false)} className="max-w-sm" />;
};

const sources = [
  { id: "1", title: "Why sourdough keeps longer", site: "breadlab.example", href: "https://example.com/", quote: "The acids slow mould down by several days." },
  { id: "2", title: "Storing bread at home", site: "kitchen.example", href: "https://example.com/", quote: "Cut side down, on a board." },
  { id: "3", title: "Your notes: baking, page 4", site: "Notes" },
];

const answers = ["Keep it cut side down on a board. It stays good for four days.", "Leave it on a wooden board, cut side down, and don't put it in the fridge. Four days is normal for sourdough.", "Board, cut side down. Four days."];
export const AnswerDemo = () => {
  const [v, setV] = useState(2), [all, setAll] = useState(2);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <p className="m-0 min-h-20 leading-relaxed">{answers[v - 1]}</p>
      <AnswerActions text={answers[v - 1]!} version={v} versions={all} onVersionChange={setV} onVote={() => {}} onAgain={() => { const n = Math.min(answers.length, all + 1); setAll(n); setV(n); }} />
    </div>
  );
};

const blankTemplate = "Write a {tone} note to {who} about {topic}, in {length}.";
export const BlanksDemo = () => {
  const [out, setOut] = useState("");
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <PromptBlanks template={blankTemplate} blanks={{ tone: { label: "Tone", options: ["friendly", "formal", "funny"] }, who: { label: "To whom", placeholder: "my landlord" }, topic: { label: "What about", placeholder: "the dripping tap" }, length: { label: "Length", options: ["two lines", "a paragraph", "a page"] } }} onSubmit={setOut} />
      <p role="status" className="m-0 max-w-lg text-center text-fg-muted">{out}</p>
    </div>
  );
};

const DockDemo = () => {
  const [log, setLog] = useState([{ me: false, text: "Hi. I know this shop inside out. What are you looking for?" }]), [text, setText] = useState(""), [open, setOpen] = useState(false), [unread, setUnread] = useState(1);
  return (
    <div className="relative h-[30rem] w-full overflow-hidden rounded-card border-2 border-line bg-canvas p-6">
      <div aria-hidden="true" className="flex flex-col gap-3">{["w-1/2 h-7", "w-4/5 h-3", "w-3/4 h-3", "w-2/3 h-3", "w-full h-32 mt-3", "w-3/5 h-3"].map((c) => <span key={c} className={`${c} rounded-[8px] bg-sunken`} />)}</div>
      <AssistantDock position="absolute" name="Pip" note="Usually answers in seconds" open={open} onOpenChange={(o) => { setOpen(o); setUnread(0); }} unread={unread} footer={<PromptInput value={text} onValueChange={setText} placeholder="Ask Pip…" onSubmit={(t) => { setLog((l) => [...l, { me: true, text: t }, { me: false, text: "Good question. This is a demo, so I only know how to be polite." }]); setText(""); }} />}>
        <div className="flex flex-col gap-3">{log.map((m, i) => <Message key={i} side={m.me ? "end" : "start"}>{m.text}</Message>)}</div>
      </AssistantDock>
    </div>
  );
};

const sureParts = [
  { text: "The lighthouse was built in 1872 " }, { text: "by a crew of forty", sure: 0.42, note: "No source says how many. Forty is typical for the time." }, { text: ". It's 31 metres tall and " },
  { text: "was switched to electricity in 1928", sure: 0.71, note: "One source says 1928, another says 1931." }, { text: ". You can visit it from May to September." },
];
export const SureDemo = () => <SureText parts={sureParts} />;

export const MemoryDemo = () => {
  const [items, setItems] = useState<MemoryItem[]>([{ id: "veg", text: "You don't eat meat", from: "You said so in March" }, { id: "dog", text: "Your dog is called Biscuit", from: "From a chat about vets" }, { id: "short", text: "You like short answers", from: "Guessed from your edits" }]), [on, setOn] = useState(true);
  return <MemoryList items={items} onItemsChange={setItems} remembering={on} onRememberingChange={setOn} />;
};

const notes = [["Running late, sorry! 10 min.", "Sorry, I'm running about ten minutes late. Start without me.", "So sorry, the tram is stuck again, so I'll be about ten minutes late. Start without me and I'll catch up."], ["Ten minutes late. Apologies.", "Apologies, I will be ten minutes late. Please begin without me.", "Please accept my apologies. Because of a delay on the tram line I will arrive about ten minutes late. Please begin without me."]];
export const ToneDemo = () => {
  const [tone, setTone] = useState<Tone>({ formal: 0.25, long: 0.5 });
  return <div className="flex w-full max-w-xl flex-col items-center gap-6 sm:flex-row"><TonePad value={tone} onValueChange={setTone} className="shrink-0" /><p className="m-0 min-h-36 flex-1 text-lg leading-relaxed">{notes[tone.formal > 0.5 ? 1 : 0]![tone.long < 0.34 ? 0 : tone.long > 0.66 ? 2 : 1]}</p></div>;
};
export const SourcesDemo = () => <SourceList sources={sources} open />;

export const aiStudioDocs: Record<string, ComponentDoc> = {
  "voice-orb": {
    importLine: from("VoiceOrb"),
    sections: [{ id: "states", title: "Four moods", description: "The loudness here is made up. Feed it your microphone's level, or the voice's.", code: `<VoiceOrb state="listening" level={level} />`, render: () => <OrbDemo /> }],
    a11y: ["Its name is what it's doing: Listening, Thinking, Speaking.", "With reduced motion the shapes stand still, so say the state in words nearby too."],
    props: [{ name: "state", type: '"idle" | "listening" | "thinking" | "speaking"', default: '"idle"', description: "What it's doing." }, { name: "level", type: "number", default: "0", description: "How loud it is right now, from 0 to 1." }, { name: "size", type: "number", default: "180", description: "Pixels across." }, labels],
  },
  "dictation-bar": {
    importLine: from("DictationBar"),
    sections: [{ id: "speak", title: "Say it", description: "The words are made up here, and your microphone stays off.", code: `<DictationBar listening={listening} level={level} text={words} onStart={start} onStop={stop} onCancel={cancel} />`, render: () => <DictationDemo /> }],
    a11y: ["One button starts and stops.", "Listening is announced, the waveform is only for looks."],
    props: [{ name: "listening", type: "boolean", description: "Whether it's on." }, { name: "level", type: "number", default: "0", description: "How loud it is right now, from 0 to 1." }, { name: "text", type: "string", description: "The words so far." }, { name: "onStart / onStop / onCancel", type: "() => void", description: "Start, use it, or throw it away." }, labels],
  },
  "agent-plan": {
    importLine: from("AgentPlan"),
    sections: [{ id: "trip", title: "Read it before it runs", description: "Untick what you don't want, then press the button.", code: `<AgentPlan title="A weekend in Porto" steps={steps} started={started} onStart={run} onStop={stop} />`, render: () => <PlanDemo /> }],
    a11y: ["Before it starts every step is a checkbox.", "After, the current step is marked and the count is announced.", "Each step says its state in words."],
    props: [{ name: "steps", type: "{ id, title, detail?, status? }[]", description: 'status is "todo", "doing", "done", "failed" or "skipped".' }, { name: "started", type: "boolean", default: "false", description: "Checkboxes before, progress after." }, { name: "onStart", type: "(ids: string[]) => void", description: "The steps that stay in." }, { name: "onStop", type: "() => void", description: "Shows Stop while a step is running." }, labels],
  },
  "agent-crew": {
    importLine: from("AgentCrew"),
    sections: [{ id: "shop", title: "Four at once", description: "Answer the ones that wait, and they get back to work.", code: `<AgentCrew agents={agents} onOpen={openAgent} />`, render: () => <CrewDemo /> }],
    a11y: ["The ones that need you come first, and the count is announced.", "Every state is written out.", "Each button says whose it is."],
    props: [{ name: "agents", type: "{ id, name, job, status, progress?, note? }[]", description: 'status is "working", "waiting", "stuck" or "done".' }, { name: "onOpen", type: "(id) => void", description: "Open or answer one." }, { name: "label", type: "string", default: '"Agents"', description: "For screen readers." }, labels],
  },
  "picture-maker": {
    importLine: from("PictureMaker"),
    sections: [{ id: "house", title: "Square by square", description: "These four were drawn by hand. Yours come from your model.", code: `<PictureMaker prompt="A small house on a hill, cut out of paper" progress={progress} pictures={pictures} count={4} value={picked} onPick={setPicked} onAgain={again} onStop={stop} />`, render: () => <PictureDemo /> }],
    a11y: ["It says when the pictures are ready, not every percent.", "Then each one is a button with a name."],
    props: [{ name: "progress", type: "number", description: "0 to 100." }, { name: "pictures", type: "{ id, picture, label? }[]", description: "They show through as it goes." }, { name: "count", type: "number", description: "How many to leave room for." }, { name: "value / onPick", type: "string / (id) => void", description: "The one that's picked." }, { name: "onAgain / onStop", type: "() => void", description: "The button under the pictures." }, { name: "ratio", type: "number", default: "1", description: "Width over height." }, labels],
  },
  "source-list": {
    importLine: from("SourceList"),
    sections: [{ id: "bread", title: "Under an answer", description: "Closed it's one line. Open it shows the lines that were used.", code: `<SourceList sources={[{ id: "1", title: "Why sourdough keeps longer", site: "breadlab.example", href, quote }]} />`, render: () => <SourceList sources={sources} /> }],
    a11y: ["A native disclosure, so it works without JavaScript.", "Links say they open in a new tab."],
    props: [{ name: "sources", type: "{ id, title, site, href?, quote? }[]", description: "In the order they're cited." }, { name: "label", type: "(count) => string", description: "On the closed strip." }, { name: "newTab", type: "string", description: "Added to links for screen readers." }],
  },
  "answer-actions": {
    importLine: from("AnswerActions"),
    sections: [{ id: "row", title: "Under every answer", description: "A thumbs down asks why, once.", code: `<AnswerActions text={answer} onVote={vote} onAgain={retry} version={2} versions={3} onVersionChange={setVersion} />`, render: () => <AnswerDemo /> }],
    a11y: ["Every button has a name, and the votes say if they're pressed.", "Copied is announced."],
    props: [{ name: "text", type: "string", description: "What Copy copies." }, { name: "onVote", type: "(vote, reason?) => void", description: '"good", "bad" or null when it\'s taken back.' }, { name: "onAgain", type: "() => void", description: "Write it again." }, { name: "version / versions / onVersionChange", type: "number / number / (n) => void", description: "Step through the versions." }, labels],
  },
  "prompt-blanks": {
    importLine: from("PromptBlanks"),
    sections: [{ id: "note", title: "Fill it in", code: `<PromptBlanks
  template="Write a {tone} note to {who} about {topic}, in {length}."
  blanks={{
    tone: { label: "Tone", options: ["friendly", "formal", "funny"] },
    who: { label: "To whom", placeholder: "my landlord" },
    topic: { label: "What about", placeholder: "the dripping tap" },
    length: { label: "Length", options: ["two lines", "a paragraph", "a page"] },
  }}
  onSubmit={(prompt) => ask(prompt)}
/>`, render: () => <BlanksDemo /> }],
    a11y: ["Every blank is a real field with its own name.", "If one is empty, the focus goes there."],
    props: [{ name: "template", type: "string", description: "With a {name} for every blank." }, { name: "blanks", type: "Record<string, { label, options?, placeholder?, defaultValue? }>", description: "Options make it a choice." }, { name: "onSubmit", type: "(prompt, values) => void", description: "The finished sentence." }, { name: "submitLabel / busy", type: "ReactNode / boolean", description: "The button." }],
  },
  "assistant-dock": {
    importLine: from("AssistantDock"),
    sections: [{ id: "shop", title: "In the corner of a shop", code: `<AssistantDock name="Pip" note="Usually answers in seconds" unread={1} footer={<PromptInput … />}>
  {messages}
</AssistantDock>`, render: () => <DockDemo /> }],
    a11y: ["The page stays usable while it's open.", "Escape closes it and the focus goes back to the button.", "New messages are part of the button's name."],
    props: [{ name: "name / note", type: "string / ReactNode", description: "Who it is." }, { name: "mark", type: "ReactNode", description: "Your own logo or face." }, { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open) => void", description: "Open or closed." }, { name: "unread", type: "number", default: "0", description: "New messages while it's closed." }, { name: "position", type: '"fixed" | "absolute"', default: '"fixed"', description: "The window's corner, or its box's." }, { name: "footer", type: "ReactNode", description: "Usually a PromptInput." }, labels],
  },
  "sure-text": {
    importLine: from("SureText"),
    sections: [{ id: "lighthouse", title: "Dotted is fairly sure, wavy is a guess", code: `<SureText parts={[
  { text: "The lighthouse was built in 1872 " },
  { text: "by a crew of forty", sure: 0.42, note: "No source says how many." },
]} />`, render: () => <SureDemo /> }],
    a11y: ["The marks are lines, not colours, and are said in words.", "The reason is announced when you press one."],
    props: [{ name: "parts", type: "{ text, sure?, note? }[]", description: "sure goes from 0 to 1." }, { name: "levels", type: "[number, number]", default: "[0.8, 0.5]", description: "Below the first it's marked, below the second it's a guess." }, labels],
  },
  "memory-list": {
    importLine: from("MemoryList"),
    sections: [{ id: "you", title: "Yours to correct", code: `<MemoryList items={items} onItemsChange={setItems} remembering={on} onRememberingChange={setOn} />`, render: () => <MemoryDemo /> }],
    a11y: ["Every button says which memory it's for.", "Forgetting can be undone, and the focus goes to Undo.", "Escape leaves a change behind."],
    props: [{ name: "items", type: "{ id, text, from? }[]", description: "What it remembers." }, { name: "onItemsChange", type: "(items) => void", description: "After a change, a forget or an undo." }, { name: "remembering / onRememberingChange", type: "boolean / (on) => void", description: "Leave them out to hide the switch." }, { name: "title", type: "ReactNode", description: "The heading." }, labels],
  },
  "tone-pad": {
    importLine: from("TonePad"),
    sections: [{ id: "late", title: "Running late", description: "Drag the dot and the note changes with it.", code: `<TonePad value={tone} onValueChange={setTone} />`, render: () => <ToneDemo /> }],
    a11y: ["Two real sliders underneath, one for each direction.", "They say Relaxed or Formal, not a number."],
    props: [{ name: "value / defaultValue", type: "{ formal, long }", default: "{ formal: 0.3, long: 0.4 }", description: "Both from 0 to 1." }, { name: "onValueChange", type: "(tone) => void", description: "While dragging too." }, labels],
  },
};
