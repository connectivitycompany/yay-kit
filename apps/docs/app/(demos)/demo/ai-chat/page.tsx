"use client";

import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  EyeTracker,
  Message,
  MessageScroller,
  NativeSelect,
  PromptInput,
  StreamingText,
  SuggestionChips,
  ThinkingPanel,
  ToolCallCard,
  cn,
} from "@yaykit/ui";
import { assistant, reply, suggestions, threads } from "./_lib/data";

type Turn = { id: number; role: "user" | "assistant"; text: string; thinking?: string; tool?: { name: string; input: unknown; output: unknown }; done?: boolean };

function Threads({ active, onPick, onNew }: { active: string; onPick: (id: string) => void; onNew: () => void }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <Button onClick={onNew} className="w-full">+ New chat</Button>
      <nav aria-label="Chats" className="flex flex-col gap-1">
        {threads.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={active === t.id ? "page" : undefined}
            onClick={() => onPick(t.id)}
            className={cn("flex flex-col rounded-[12px] px-3 py-2 text-start hover:bg-fg/6 aria-[current=page]:-rotate-[0.6deg] aria-[current=page]:bg-accent aria-[current=page]:text-on-accent")}
          >
            <span className="truncate text-sm font-semibold">{t.title}</span>
            <span className="text-xs opacity-70">{t.when}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function AiChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [thread, setThread] = useState("new");
  const [model, setModel] = useState("sticky-fast");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setBusy(false);
    setTurns((ts) => ts.map((t) => ({ ...t, done: true })));
  };
  useEffect(() => () => stop(), []);

  function send(text: string) {
    const r = reply(text);
    const id = Date.now();
    setDraft("");
    setBusy(true);
    setTurns((ts) => [...ts, { id, role: "user", text, done: true }, { id: id + 1, role: "assistant", text: "", thinking: r.thinking, tool: r.tool }]);
    // fake streaming — replace with your model's stream
    const words = r.text.split(" ");
    let i = 0;
    setTimeout(() => {
      timer.current = setInterval(() => {
        i++;
        setTurns((ts) => ts.map((t) => (t.id === id + 1 ? { ...t, text: words.slice(0, i).join(" "), done: i >= words.length } : t)));
        if (i >= words.length) stop();
      }, 60);
    }, 700);
  }

  const newChat = () => (stop(), setTurns([]), setThread("new"));

  return (
    <div className="flex h-dvh bg-canvas text-fg">
      <aside className="hidden w-72 shrink-0 border-e-2 border-dashed border-line bg-surface p-4 md:block">
        <p className="m-0 mb-4 flex items-center gap-2 font-display text-lg font-extrabold">
          <span aria-hidden="true" className="grid size-8 -rotate-6 place-items-center rounded-[10px] border-[3px] border-edge bg-accent text-sm text-on-accent shadow-sticker">{assistant.initials}</span>
          {assistant.name}
        </p>
        <Threads active={thread} onPick={(id) => (setThread(id), setTurns([]))} onNew={newChat} />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b-2 border-dashed border-line px-4 py-3">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon" className="size-9 md:hidden" aria-label="Open chats">☰</Button>
            </DrawerTrigger>
            <DrawerContent side="left" className="w-72 p-4">
              <DrawerTitle className="mb-4">Chats</DrawerTitle>
              <DrawerDescription className="sr-only">Your conversations</DrawerDescription>
              <Threads active={thread} onPick={(id) => (setThread(id), setTurns([]))} onNew={newChat} />
            </DrawerContent>
          </Drawer>
          <h1 className="m-0 truncate font-display text-lg font-extrabold">{threads.find((t) => t.id === thread)?.title ?? "New chat"}</h1>
          <label className="ms-auto flex items-center gap-2 text-sm font-semibold">
            <span className="sr-only">Model</span>
            <NativeSelect value={model} onChange={(e) => setModel(e.target.value)} className="h-9 w-40">
              <option value="sticky-fast">Sticky Fast</option>
              <option value="sticky-pro">Sticky Pro</option>
            </NativeSelect>
          </label>
        </header>

        {turns.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center">
            <EyeTracker size={96} />
            <h2 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">What are we making today?</h2>
            <SuggestionChips className="max-w-xl justify-center" suggestions={suggestions} onSelect={send} />
          </div>
        ) : (
          <MessageScroller label="Conversation" className="flex-1 px-4 py-6">
            {turns.map((t) =>
              t.role === "user" ? (
                <Message key={t.id} side="end">{t.text}</Message>
              ) : (
                <Message key={t.id} avatar={<Avatar size="sm"><AvatarFallback tone="sunny">{assistant.initials}</AvatarFallback></Avatar>} author={assistant.name}>
                  <div className="flex flex-col gap-2">
                    {t.thinking ? <ThinkingPanel active={!t.text && !t.done} summary={t.text || t.done ? "Thought for a moment" : undefined}>{t.thinking}</ThinkingPanel> : null}
                    {t.tool ? <ToolCallCard name={t.tool.name} status={t.text || t.done ? "done" : "running"} input={t.tool.input} output={t.text || t.done ? t.tool.output : undefined} /> : null}
                    {t.text ? <StreamingText text={t.text} streaming={!t.done} /> : null}
                  </div>
                </Message>
              ),
            )}
          </MessageScroller>
        )}

        <div className="mx-auto w-full max-w-3xl px-4 pb-4">
          <PromptInput value={draft} onValueChange={setDraft} onSubmit={send} busy={busy} onStop={stop} placeholder={`Message ${assistant.name}…`} />
          <p className="m-0 mt-2 text-center text-xs text-fg-muted">Demo replies. Connect your model in _lib/data.ts.</p>
        </div>
      </main>
    </div>
  );
}
