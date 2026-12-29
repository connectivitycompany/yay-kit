"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  ClientOnly,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  MentionComposer,
  MessageRow,
  MessageScroller,
  Skeleton,
  Status,
} from "@yaykit/ui";
import { autoReply, byId, channels as seedChannels, me, people, presence, seed, workspaces, type Channel, type Msg } from "./_lib/data";

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const dayLabel = (d: Date) => {
  const today = new Date();
  const y = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (sameDay(d, today)) return "Today";
  if (sameDay(d, y)) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(d);
};

/** Turns "@sam" into a highlighted mention. */
const Text = ({ text }: { text: string }) => {
  const parts = text.split(/(@[\p{L}\p{N}_.-]+)/u);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("@") && people.some((x) => (x.handle ?? "") === p.slice(1).toLowerCase()) ? (
          <span key={i} className="rounded-[4px] bg-primary/15 px-0.5 font-semibold text-fg">{p}</span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
};

const statusTone = { online: "online", away: "away", busy: "busy", offline: "offline" } as const;

const Hive = () => {
  const [workspace, setWorkspace] = useState("lemon");
  const [channels, setChannels] = useState<Channel[]>(seedChannels);
  const [active, setActive] = useState("general");
  const [messages, setMessages] = useState<Msg[]>(seed);
  const [draft, setDraft] = useState("");
  const [threadDraft, setThreadDraft] = useState("");
  const [threadOf, setThreadOf] = useState<string | null>(null);
  const [showMembers, setShowMembers] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [typing, setTyping] = useState<string | null>(null);
  const [wide, setWide] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const channel = channels.find((c) => c.id === active)!;
  const list = useMemo(() => messages.filter((m) => m.channel === active).sort((a, b) => +a.at - +b.at), [messages, active]);
  const parent = messages.find((m) => m.id === threadOf) ?? null;
  const title = channel.kind === "channel" ? `#${channel.name}` : channel.name;

  const open = (id: string) => {
    setActive(id);
    setThreadOf(null);
    setNavOpen(false);
    setChannels((cs) => cs.map((c) => (c.id === id ? { ...c, unread: 0, mentions: 0 } : c)));
  };

  const react = (id: string, emoji: string, inThread?: string) =>
    setMessages((ms) =>
      ms.map((m) => {
        const bump = (x: Msg): Msg => {
          if (x.id !== id) return x;
          const rs = x.reactions ?? [];
          const has = rs.find((r) => r.emoji === emoji);
          const next = has
            ? rs.map((r) => (r.emoji === emoji ? { ...r, count: r.count + (r.reacted ? -1 : 1), reacted: !r.reacted } : r)).filter((r) => r.count > 0)
            : [...rs, { emoji, label: emoji === "👍" ? "thumbs up" : emoji, count: 1, reacted: true }];
          return { ...x, reactions: next };
        };
        return inThread && m.id === inThread ? { ...m, thread: m.thread?.map(bump) } : bump(m);
      }),
    );

  const post = (text: string) => {
    setMessages((ms) => [...ms, { id: `n${Date.now()}`, channel: active, author: me.id, at: new Date(), text }]);
    setDraft("");
    const r = autoReply[active];
    if (!r) return;
    if (timer.current) clearTimeout(timer.current);
    setTyping(r.from);
    timer.current = setTimeout(() => {
      setTyping(null);
      setMessages((ms) => [...ms, { id: `r${Date.now()}`, channel: active, author: r.from, at: new Date(), text: r.text }]);
    }, 1600);
  };

  const reply = (text: string) => {
    if (!threadOf) return;
    setMessages((ms) => ms.map((m) => (m.id === threadOf ? { ...m, thread: [...(m.thread ?? []), { id: `t${Date.now()}`, channel: m.channel, author: me.id, at: new Date(), text }] } : m)));
    setThreadDraft("");
  };

  const sidebar = (
    <nav aria-label="Channels and messages" className="flex h-full flex-col gap-5 overflow-y-auto p-3">
      <div className="flex items-center justify-between px-2 pt-1">
        <span className="font-display text-lg font-extrabold">{workspaces.find((w) => w.id === workspace)!.name}</span>
      </div>
      {(["channel", "dm"] as const).map((kind) => (
        <div key={kind} className="flex flex-col gap-0.5">
          <p className="m-0 px-2 pb-1 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{kind === "channel" ? "Channels" : "Direct messages"}</p>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {channels.filter((c) => c.kind === kind).map((c) => {
              const other = kind === "dm" ? byId(c.members.find((m) => m !== me.id)!) : null;
              const current = c.id === active;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-current={current ? "page" : undefined}
                    onClick={() => open(c.id)}
                    className={`flex w-full items-center gap-2 rounded-[10px] px-2 py-1.5 text-start text-sm outline-none focus-visible:outline-2 focus-visible:outline-focus ${current ? "bg-primary font-semibold text-on-primary" : c.unread ? "font-semibold text-fg hover:bg-sunken" : "text-fg-muted hover:bg-sunken hover:text-fg"}`}
                  >
                    {other ? (
                      <span className="relative">
                        <Avatar size="sm" aria-hidden="true" className="size-5 text-[8px]"><AvatarFallback tone={other.tone}>{other.initials}</AvatarFallback></Avatar>
                      </span>
                    ) : (
                      <span aria-hidden="true" className="w-5 text-center">#</span>
                    )}
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    {other ? <Status tone={statusTone[presence[other.id]!]} size="sm" hideLabel>{presence[other.id]}</Status> : null}
                    {c.mentions ? (
                      <span className="rounded-pill bg-danger px-1.5 text-xs font-bold text-on-danger">{c.mentions}<span className="sr-only"> {c.mentions === 1 ? "mention" : "mentions"}</span></span>
                    ) : c.unread && !current ? (
                      <span className="sr-only">, {c.unread} unread</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const thread = parent ? (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <h2 className="m-0 font-display text-base font-extrabold">Thread</h2>
          <p className="m-0 text-xs text-fg-muted">{title}</p>
        </div>
        {wide ? <button type="button" onClick={() => setThreadOf(null)} aria-label="Close thread" className="grid size-8 place-items-center rounded-full outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">✕</button> : null}
      </div>
      <MessageScroller label={`Thread on ${byId(parent.author).name}'s message`} className="min-h-0 flex-1 py-2">
        <MessageRow author={byId(parent.author)} at={parent.at}><Text text={parent.text} /></MessageRow>
        <p className="mx-4 my-2 border-b border-line pb-1 text-xs font-semibold text-fg-muted">{parent.thread?.length ?? 0} replies</p>
        {(parent.thread ?? []).map((r) => (
          <MessageRow key={r.id} author={byId(r.author)} at={r.at} reactions={r.reactions} onReact={(e) => react(r.id, e, parent.id)}><Text text={r.text} /></MessageRow>
        ))}
      </MessageScroller>
      <div className="p-3">
        <MentionComposer value={threadDraft} onValueChange={setThreadDraft} onSubmit={reply} people={people.filter((p) => p.id !== me.id)} label="Reply in thread" placeholder="Reply…" />
      </div>
    </div>
  ) : null;

  return (
    <div className="flex h-dvh">
      {/* workspace rail (Discord-style) */}
      <nav aria-label="Workspaces" className="hidden w-[4.5rem] shrink-0 flex-col items-center gap-3 border-e border-line bg-sunken py-4 md:flex">
        {workspaces.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-label={w.name}
            aria-current={workspace === w.id ? "true" : undefined}
            onClick={() => setWorkspace(w.id)}
            className={`grid size-11 place-items-center font-display text-lg font-extrabold outline-none transition-[border-radius] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${w.tone} ${workspace === w.id ? "rounded-[14px] ring-2 ring-fg ring-offset-2 ring-offset-sunken" : "rounded-full hover:rounded-[14px]"}`}
          >
            {w.letter}
          </button>
        ))}
        <button type="button" aria-label="Add a workspace" className="grid size-11 place-items-center rounded-full border-2 border-dashed border-line text-xl text-fg-muted outline-none hover:border-fg hover:text-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">+</button>
      </nav>

      {/* channel sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-line bg-surface lg:block">{sidebar}</aside>
      <Drawer open={navOpen} onOpenChange={setNavOpen}>
        <DrawerContent side="left" className="p-0">
          <DrawerHeader className="sr-only"><DrawerTitle>Channels</DrawerTitle></DrawerHeader>
          {sidebar}
        </DrawerContent>
      </Drawer>

      {/* channel */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <button type="button" aria-label="Open channels" onClick={() => setNavOpen(true)} className="grid size-9 place-items-center rounded-[10px] border border-line outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus lg:hidden transition-colors">☰</button>
          <div className="min-w-0 flex-1">
            <h1 className="m-0 truncate font-display text-lg font-extrabold">{title}</h1>
            {channel.topic ? <p className="m-0 truncate text-xs text-fg-muted">{channel.topic}</p> : null}
          </div>
          <button
            type="button"
            aria-pressed={showMembers}
            onClick={() => setShowMembers((v) => !v)}
            className="flex items-center gap-1.5 rounded-pill border border-line px-2.5 py-1 text-sm font-semibold outline-none hover:bg-sunken aria-pressed:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors"
          >
            <span aria-hidden="true">👥</span>{channel.members.length}<span className="sr-only"> members</span>
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">
            <MessageScroller label={`Messages in ${title}`} className="min-h-0 flex-1 pb-3">
              {list.map((m, i) => {
                const prev = list[i - 1];
                const newDay = !prev || !sameDay(prev.at, m.at);
                const continued = !!prev && !newDay && prev.author === m.author && +m.at - +prev.at < 5 * 60_000;
                return (
                  <Fragment key={m.id}>
                    {newDay ? (
                      <div role="separator" aria-label={dayLabel(m.at)} className="my-3 flex items-center gap-3 px-4 text-xs font-semibold text-fg-muted">
                        <span className="h-px flex-1 bg-line" />
                        <span aria-hidden="true" className="rounded-pill border border-line px-2.5 py-0.5">{dayLabel(m.at)}</span>
                        <span className="h-px flex-1 bg-line" />
                      </div>
                    ) : null}
                    <MessageRow
                      author={byId(m.author)}
                      at={m.at}
                      continued={continued}
                      highlight={/@gor\b/i.test(m.text)}
                      reactions={m.reactions}
                      onReact={(e) => react(m.id, e)}
                      onOpenThread={() => setThreadOf(m.id)}
                      replies={m.thread?.length ? { count: m.thread.length, people: [...new Set(m.thread.map((r) => r.author))].map(byId), last: m.thread.at(-1)!.at } : undefined}
                    >
                      <Text text={m.text} />
                    </MessageRow>
                  </Fragment>
                );
              })}
            </MessageScroller>
            <div className="px-4 pb-4">
              <p role="status" className="m-0 h-5 px-1 text-xs text-fg-muted">{typing ? `${byId(typing).name} is typing…` : ""}</p>
              <MentionComposer
                value={draft}
                onValueChange={setDraft}
                onSubmit={post}
                people={people.filter((p) => p.id !== me.id)}
                label={`Message ${title}`}
                placeholder={`Message ${title}`}
                tools={
                  <>
                    <button type="button" aria-label="Attach a file" className="grid size-8 place-items-center rounded-[8px] text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">📎</button>
                    <button type="button" aria-label="Add an emoji" onClick={() => setDraft((d) => `${d}🙂`)} className="grid size-8 place-items-center rounded-[8px] text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">🙂</button>
                  </>
                }
              />
            </div>
          </div>

          {/* thread or members (side panel on wide screens) */}
          {wide && parent ? <aside aria-label="Thread" className="flex w-96 shrink-0 flex-col border-s border-line bg-surface">{thread}</aside> : null}
          {wide && !parent && showMembers ? (
            <aside aria-label="Members" className="w-64 shrink-0 overflow-y-auto border-s border-line bg-surface p-4">
              <h2 className="m-0 mb-3 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Members · {channel.members.length}</h2>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {channel.members.map(byId).map((p) => (
                  <li key={p.id} className="flex items-center gap-2 text-sm">
                    <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={p.tone}>{p.initials}</AvatarFallback></Avatar>
                    <span className="min-w-0 flex-1 truncate">{p.name}{p.id === me.id ? " (you)" : ""}</span>
                    <Status tone={statusTone[presence[p.id]!]} size="sm" hideLabel>{presence[p.id]}</Status>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </main>

      {/* thread on small screens */}
      {!wide ? (
        <Drawer open={!!parent} onOpenChange={(o) => !o && setThreadOf(null)}>
          <DrawerContent side="right" className="w-full max-w-md p-0">
            <DrawerHeader className="sr-only"><DrawerTitle>Thread</DrawerTitle></DrawerHeader>
            {thread}
          </DrawerContent>
        </Drawer>
      ) : null}
    </div>
  );
};

const TeamPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Hive /></ClientOnly>;

export default TeamPage;
