"use client";

import { useEffect, useRef, useState } from "react";
import {
  ApprovalCard,
  Avatar,
  AvatarFallback,
  ClientOnly,
  Markdown,
  Message,
  MessageScroller,
  PromptInput,
  Skeleton,
  SuggestionChips,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThinkingPanel,
  ToolCallCard,
  Trace,
  type ApprovalStatus,
  type TraceStep,
} from "@yaykit/ui";
import { runFor, suggestions, type Run, type RunEvent } from "./_lib/runs";

type ChatItem =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "agent"; text: string }
  | { id: string; kind: "thinking"; text: string; active: boolean }
  | { id: string; kind: "approval"; action: string; description: string; details: string; risk: "low" | "medium" | "high"; status: ApprovalStatus };

type Tool = { id: string; name: string; input: unknown; output?: unknown; status: "running" | "done" | "error" };
type Phase = "idle" | "working" | "waiting" | "done" | "stopped";

const phaseCopy: Record<Phase, { text: string; tone: string }> = {
  idle: { text: "Ready", tone: "bg-sunken text-fg" },
  working: { text: "Working…", tone: "bg-primary text-on-primary" },
  waiting: { text: "Needs your OK", tone: "bg-[var(--yay-color-warning,var(--yay-color-accent))] text-[var(--yay-color-on-warning,var(--yay-color-on-accent))]" },
  done: { text: "Done", tone: "bg-success text-on-success" },
  stopped: { text: "Stopped", tone: "bg-sunken text-fg" },
};

const Scout = () => {
  const [chat, setChat] = useState<ChatItem[]>([]);
  const [steps, setSteps] = useState<(TraceStep & { note?: string })[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [files, setFiles] = useState<{ name: string; body: string }[]>([]);
  const [openFile, setOpenFile] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [prompt, setPrompt] = useState("");
  const [panel, setPanel] = useState("plan");
  const [mobileTab, setMobileTab] = useState("chat");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const run = useRef<Run | null>(null);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  const apply = (e: RunEvent) => {
    switch (e.kind) {
      case "plan":
        setSteps(e.steps.map((title, i) => ({ id: String(i), title, status: "pending" })));
        break;
      case "step":
        setSteps((s) => s.map((x, i) => (i === e.index ? { ...x, status: e.status, note: e.note ?? x.note } : x)));
        break;
      case "tool":
        setTools((ts) => (ts.some((t) => t.id === e.id) ? ts.map((t) => (t.id === e.id ? { ...t, output: e.output, status: e.status } : t)) : [...ts, { id: e.id, name: e.name, input: e.input, output: e.output, status: e.status }]));
        break;
      case "file":
        setFiles((fs) => [...fs.filter((f) => f.name !== e.name), { name: e.name, body: e.body }]);
        setOpenFile(e.name);
        break;
      case "approval":
        setChat((c) => [...c.map((x) => (x.kind === "thinking" ? { ...x, active: false } : x)), { id: `a${Date.now()}`, kind: "approval", action: e.action, description: e.description, details: e.details, risk: e.risk, status: "pending" }]);
        setSteps((s) => s.map((x, i) => (i === e.step ? { ...x, status: "running", note: "Waiting for your OK" } : x)));
        setPhase("waiting");
        break;
      case "say":
        setChat((c) => [...c.map((x) => (x.kind === "thinking" ? { ...x, active: false } : x)), { id: `s${Date.now()}`, kind: "agent", text: e.text }]);
        setPhase("done");
        break;
    }
  };

  const play = (events: RunEvent[]) => {
    clear();
    setPhase("working");
    for (const e of events) timers.current.push(setTimeout(() => apply(e), e.at));
  };

  const start = (text: string) => {
    if (!text.trim()) return;
    const r = runFor(text.trim());
    run.current = r;
    setPrompt("");
    setSteps([]);
    setTools([]);
    setChat((c) => [...c, { id: `u${Date.now()}`, kind: "user", text: text.trim() }, { id: `t${Date.now()}`, kind: "thinking", text: r.thinking, active: true }]);
    setPanel("plan");
    play(r.events);
  };

  const answer = (id: string, ok: boolean) => {
    setChat((c) => c.map((x) => (x.id === id && x.kind === "approval" ? { ...x, status: ok ? "approved" : "denied" } : x)));
    const after = run.current?.afterApproval;
    if (after) play(ok ? after.approved : after.denied);
  };

  const stop = () => {
    clear();
    setPhase("stopped");
    setSteps((s) => s.map((x) => (x.status === "running" || x.status === "pending" ? { ...x, status: "error", note: "Stopped" } : x)));
    setChat((c) => [...c.map((x) => (x.kind === "thinking" ? { ...x, active: false } : x)), { id: `x${Date.now()}`, kind: "agent", text: "Stopped. Nothing else was changed — tell me how you'd like to continue." }]);
  };

  const busy = phase === "working";
  const file = files.find((f) => f.name === openFile) ?? files.at(-1);

  const chatPane = (
    <section aria-label="Chat with Scout" className="flex h-full min-h-0 flex-col">
      <MessageScroller label="Conversation with Scout" className="min-h-0 flex-1 px-4 py-4">
        {chat.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-10 text-center">
            <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-primary text-2xl text-on-primary">✦</span>
            <h1 className="m-0 font-display text-2xl font-extrabold">What should Scout do?</h1>
            <p className="m-0 text-fg-muted">Scout plans the work, uses tools, saves files and asks you before anything that sends or changes something.</p>
            <SuggestionChips suggestions={suggestions} onSelect={start} label="Try one" />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {chat.map((m) => {
              if (m.kind === "user") return <Message key={m.id} side="end" author="You">{m.text}</Message>;
              if (m.kind === "agent")
                return (
                  <Message key={m.id} author="Scout" avatar={<Avatar size="sm"><AvatarFallback tone="mint">S</AvatarFallback></Avatar>}>
                    {m.text}
                  </Message>
                );
              if (m.kind === "thinking") return <ThinkingPanel key={m.id} active={m.active} summary={m.active ? "Thinking…" : "How Scout approached it"}>{m.text}</ThinkingPanel>;
              return (
                <ApprovalCard
                  key={m.id}
                  agent="Scout"
                  action={m.action}
                  description={m.description}
                  details={<pre className="m-0 whitespace-pre-wrap">{m.details}</pre>}
                  risk={m.risk}
                  status={m.status}
                  onApprove={() => answer(m.id, true)}
                  onDeny={() => answer(m.id, false)}
                />
              );
            })}
          </div>
        )}
      </MessageScroller>
      <div className="border-t border-line p-3">
        <PromptInput value={prompt} onValueChange={setPrompt} onSubmit={start} busy={busy} onStop={stop} placeholder="Ask Scout to do something…" label="Message Scout" />
      </div>
    </section>
  );

  const workPane = (
    <section aria-label="Scout's work" className="flex h-full min-h-0 flex-col gap-3 p-4">
      <Tabs value={panel} onValueChange={setPanel} className="flex min-h-0 flex-1 flex-col">
        <TabsList aria-label="Work">
          <TabsTrigger value="plan">Plan</TabsTrigger>
          <TabsTrigger value="activity">Activity{tools.length ? ` (${tools.length})` : ""}</TabsTrigger>
          <TabsTrigger value="files">Files{files.length ? ` (${files.length})` : ""}</TabsTrigger>
        </TabsList>
        <TabsContent value="plan" className="min-h-0 flex-1 overflow-y-auto pt-4">
          {steps.length ? <Trace steps={steps.map(({ note, ...st }) => ({ ...st, title: <span className="flex flex-col"><span>{st.title}</span>{note ? <span className="text-xs font-normal text-fg-muted">{note}</span> : null}</span> }))} /> : <p className="m-0 text-sm text-fg-muted">The plan shows up here once Scout starts.</p>}
        </TabsContent>
        <TabsContent value="activity" className="min-h-0 flex-1 overflow-y-auto pt-4">
          {tools.length ? (
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {tools.map((t) => <li key={t.id}><ToolCallCard name={t.name} status={t.status} input={t.input} output={t.output} /></li>)}
            </ol>
          ) : (
            <p className="m-0 text-sm text-fg-muted">Every tool Scout uses is listed here, with what went in and what came out.</p>
          )}
        </TabsContent>
        <TabsContent value="files" className="flex min-h-0 flex-1 flex-col gap-3 pt-4">
          {files.length ? (
            <>
              <div role="group" aria-label="Files" className="flex flex-wrap gap-2">
                {files.map((f) => (
                  <button key={f.name} type="button" aria-pressed={file?.name === f.name} onClick={() => setOpenFile(f.name)} className="rounded-pill border border-line px-3 py-1 font-mono text-xs outline-none hover:border-fg aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-surface focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                    📄 {f.name}
                  </button>
                ))}
              </div>
              {file ? <Markdown className="min-h-0 flex-1 overflow-y-auto rounded-card border border-line bg-surface p-4">{file.body}</Markdown> : null}
            </>
          ) : (
            <p className="m-0 text-sm text-fg-muted">Files Scout writes appear here.</p>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <Avatar size="sm" aria-hidden="true"><AvatarFallback tone="mint">S</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <p className="m-0 font-display text-lg font-extrabold leading-tight">Scout</p>
          <p className="m-0 truncate text-xs text-fg-muted">{run.current ? run.current.title : "Your AI agent"}</p>
        </div>
        <span role="status" className={`rounded-pill px-2.5 py-1 text-xs font-bold ${phaseCopy[phase].tone}`}>{phaseCopy[phase].text}</span>
      </header>

      {/* wide: side by side */}
      <div className="hidden min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem]">
        <div className="min-h-0 border-e border-line">{chatPane}</div>
        <div className="min-h-0 bg-surface">{workPane}</div>
      </div>

      {/* phones: switch between chat and work */}
      <Tabs value={mobileTab} onValueChange={setMobileTab} className="flex min-h-0 flex-1 flex-col lg:hidden">
        <TabsList aria-label="Show" className="mx-4 mt-3 self-start">
          <TabsTrigger value="chat">Chat</TabsTrigger>
          <TabsTrigger value="work">Work{phase === "waiting" ? " • 1" : ""}</TabsTrigger>
        </TabsList>
        <TabsContent value="chat" className="min-h-0 flex-1">{chatPane}</TabsContent>
        <TabsContent value="work" className="min-h-0 flex-1">{workPane}</TabsContent>
      </Tabs>
    </main>
  );
};

const AgentPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Scout /></ClientOnly>;

export default AgentPage;
