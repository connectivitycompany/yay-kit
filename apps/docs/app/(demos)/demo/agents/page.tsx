"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarStatus, Marker, Message, MessageScroller, PromptInput, StreamingText, SuggestionChips, Token, cn } from "@yaykit/ui";
import { agents, mentioned, openers, reply, type Agent } from "./_lib/agents";

type Turn = { id: number; from: "me" | string; text: string; done: boolean };
type Thread = "team" | string;

const agentById = (id: string) => agents.find((a) => a.id === id)!;

/** Renders @Name as a mention token. */
const WithMentions = ({ text }: { text: string }) => {
  const parts = text.split(/(@\w+)/g);
  return (
    <>
      {parts.map((p, i) => {
        const a = p.startsWith("@") ? agents.find((x) => `@${x.name}`.toLowerCase() === p.toLowerCase()) : undefined;
        return a ? <Token key={i} kind="mention">{a.name}</Token> : <span key={i}>{p}</span>;
      })}
    </>
  );
};

const Huddle = () => {
  const [thread, setThread] = useState<Thread>("team");
  const [threads, setThreads] = useState<Record<Thread, Turn[]>>({});
  const [draft, setDraft] = useState("");
  const [working, setWorking] = useState<string | null>(null);
  const queue = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => queue.current.forEach(clearTimeout), []);

  const turns = threads[thread] ?? [];
  const busy = working !== null;

  const push = (t: Thread, turn: Turn) => {
    setThreads((all) => ({ ...all, [t]: [...(all[t] ?? []), turn] }));
  };
  const finish = (t: Thread, id: number) => {
    setThreads((all) => ({ ...all, [t]: (all[t] ?? []).map((x) => (x.id === id ? { ...x, done: true } : x)) }));
  };

  const send = (text: string) => {
    const p = text.trim();
    if (!p || busy) return;
    const t = thread;
    setDraft("");
    push(t, { id: Date.now(), from: "me", text: p, done: true });
    const responders: Agent[] = t === "team" ? (mentioned(p).length ? mentioned(p) : agents) : [agentById(t)];
    let delay = 500;
    const said: string[] = [];
    responders.forEach((a, i) => {
      const others = [...said];
      said.push(a.id);
      queue.current.push(
        setTimeout(() => setWorking(a.id), delay - 400),
        setTimeout(() => {
          const id = Date.now() + i;
          const body = reply(a, p, others);
          push(t, { id, from: a.id, text: body, done: false });
          queue.current.push(setTimeout(() => finish(t, id), body.length * 18));
          if (i === responders.length - 1) queue.current.push(setTimeout(() => setWorking(null), body.length * 18));
        }, delay),
      );
      delay += 1400 + reply(a, p, others).length * 18;
    });
  };

  const unread = (id: Thread) => (threads[id] ?? []).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Conversations" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {[{ id: "team", label: "Team huddle", sub: "All four agents" }, ...agents.map((a) => ({ id: a.id, label: a.name, sub: a.role }))].map((c) => {
          const a = agents.find((x) => x.id === c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-current={thread === c.id ? "page" : undefined}
              onClick={() => setThread(c.id)}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-[16px] border-2 border-transparent px-3 py-2.5 text-start outline-none",
                "hover:bg-sunken aria-[current=page]:border-edge aria-[current=page]:bg-surface aria-[current=page]:shadow-sticker",
                "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus",
              )}
            >
              {a ? (
                <AvatarStatus status={working === a.id ? "busy" : "online"} label={working === a.id ? "Replying" : "Available"}>
                  <Avatar size="sm"><AvatarFallback tone={a.tone}>{a.emoji}</AvatarFallback></Avatar>
                </AvatarStatus>
              ) : (
                <span aria-hidden="true" className="flex -space-x-2">
                  {agents.slice(0, 3).map((x) => <span key={x.id} className="grid size-7 place-items-center rounded-full border-2 border-edge bg-surface text-xs">{x.emoji}</span>)}
                </span>
              )}
              <span className="min-w-0">
                <span className="block font-semibold">{c.label}</span>
                <span className="block text-xs text-fg-muted">{c.sub}{unread(c.id) ? ` · ${unread(c.id)} msgs` : ""}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <section aria-label={thread === "team" ? "Team huddle" : `Chat with ${agentById(thread).name}`} className="flex min-h-[60dvh] min-w-0 flex-col gap-4 rounded-[24px] border-[3px] border-edge bg-surface p-4 shadow-sticker sm:p-6">
        <MessageScroller label="Messages" className="max-h-[56dvh] flex-1">
          <Marker>{openers[thread]}</Marker>
          {turns.map((t) => {
            if (t.from === "me")
              return (
                <Message key={t.id} side="end" author="You" avatar={<Avatar size="sm"><AvatarFallback tone="tomato">GM</AvatarFallback></Avatar>}>
                  <WithMentions text={t.text} />
                </Message>
              );
            const a = agentById(t.from);
            return (
              <Message key={t.id} author={`${a.name} · ${a.role}`} tone={a.id === "critic" ? "mint" : "paper"} avatar={<Avatar size="sm"><AvatarFallback tone={a.tone}>{a.emoji}</AvatarFallback></Avatar>}>
                <StreamingText text={t.text} streaming={!t.done} />
              </Message>
            );
          })}
        </MessageScroller>
        <p className="m-0 min-h-5 text-sm text-fg-muted" role="status">
          {working ? `${agentById(working).name} is typing…` : ""}
        </p>
        {!turns.length && thread === "team" ? (
          <SuggestionChips suggestions={["Name ideas for a winter sticker pack", "@Pixel @Judge a holo cat sticker", "Should we sell bundles?"]} onSelect={send} />
        ) : null}
        <PromptInput label="Message the agents" placeholder={thread === "team" ? "Ask everyone, or @mention…" : `Message ${agentById(thread).name}…`} value={draft} onValueChange={setDraft} onSubmit={send} busy={busy} />
      </section>
    </div>
  );
};

export default Huddle;
