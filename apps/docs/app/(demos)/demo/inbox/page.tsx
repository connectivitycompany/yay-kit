"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Button,
  ClientOnly,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Input,
  Kbd,
  Skeleton,
  StreamingText,
  Textarea,
  Timestamp,
  toast,
} from "@yaykit/ui";
import { labels, me, seed, type Thread } from "./_lib/mail";

type Folder = "inbox" | "starred" | "snoozed" | "sent" | "drafts" | "archive";
const FOLDERS: { id: Folder; name: string; icon: string }[] = [
  { id: "inbox", name: "Inbox", icon: "📥" },
  { id: "starred", name: "Starred", icon: "⭐" },
  { id: "snoozed", name: "Snoozed", icon: "⏰" },
  { id: "sent", name: "Sent", icon: "📤" },
  { id: "drafts", name: "Drafts", icon: "📝" },
  { id: "archive", name: "Archive", icon: "🗄️" },
];

const Postbox = () => {
  const [threads, setThreads] = useState<Thread[]>(seed);
  const [folder, setFolder] = useState<Folder>("inbox");
  const [label, setLabel] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [summary, setSummary] = useState<{ id: string; streaming: boolean } | null>(null);
  const [reply, setReply] = useState("");
  const [expanded, setExpanded] = useState<number[]>([]);
  const [wide, setWide] = useState(true);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const mq = matchMedia("(min-width: 900px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const list = useMemo(
    () =>
      threads
        .filter((t) => {
          if (folder === "starred") return t.starred && t.folder !== "archive";
          if (folder === "snoozed") return !!t.snoozedUntil;
          if (folder === "inbox") return t.folder === "inbox" && !t.snoozedUntil;
          return t.folder === folder;
        })
        .filter((t) => !label || t.labels.includes(label))
        .filter((t) => !q || (t.subject + t.messages.map((m) => m.body + m.from.name).join(" ")).toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => +b.messages.at(-1)!.at - +a.messages.at(-1)!.at),
    [threads, folder, label, q],
  );
  const open = threads.find((t) => t.id === openId) ?? null;
  const unread = threads.filter((t) => t.folder === "inbox" && t.unread && !t.snoozedUntil).length;

  const patch = (ids: string[], p: Partial<Thread>) => setThreads((ts) => ts.map((t) => (ids.includes(t.id) ? { ...t, ...p } : t)));
  const openThread = (t: Thread) => {
    setOpenId(t.id);
    setExpanded([t.messages.length - 1]);
    setSummary(null);
    setReply("");
    if (t.unread) patch([t.id], { unread: false });
  };
  const archive = (ids: string[]) => {
    patch(ids, { folder: "archive" });
    setPicked([]);
    if (openId && ids.includes(openId)) setOpenId(null);
    toast(`${ids.length === 1 ? "Conversation" : `${ids.length} conversations`} archived`, {
      action: { label: "Undo", onClick: () => patch(ids, { folder: "inbox" }) },
    } as never);
  };
  const snooze = (t: Thread, until: string) => {
    patch([t.id], { snoozedUntil: until });
    if (openId === t.id) setOpenId(null);
    toast.success(`Snoozed until ${until}`);
  };
  const send = () => {
    if (!open || !reply.trim()) return;
    setThreads((ts) => ts.map((t) => (t.id === open.id ? { ...t, messages: [...t.messages, { from: me, to: t.messages[0]!.from.email, at: new Date(), body: reply.trim() }] } : t)));
    setExpanded((e) => [...e, open.messages.length]);
    setReply("");
    toast.success("Sent");
  };

  // Gmail-style keys: j/k move, Enter or o open, e archive, s star, r reply, Esc back
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable], [role=menu]") || e.metaKey || e.ctrlKey || e.altKey) return;
      const cur = list[cursor];
      if (e.key === "j" || e.key === "k") {
        e.preventDefault();
        const i = Math.max(0, Math.min(list.length - 1, cursor + (e.key === "j" ? 1 : -1)));
        setCursor(i);
        rowRefs.current[i]?.focus();
      } else if ((e.key === "o" || e.key === "Enter") && cur && !t.closest("button")) {
        openThread(cur);
      } else if (e.key === "e" && (open ?? cur)) {
        archive([(open ?? cur)!.id]);
      } else if (e.key === "s" && (open ?? cur)) {
        const x = (open ?? cur)!;
        patch([x.id], { starred: !x.starred });
      } else if (e.key === "r" && open) {
        e.preventDefault();
        replyRef.current?.focus();
      } else if (e.key === "Escape" && open) {
        setOpenId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const sidebar = (
    <nav aria-label="Mailboxes" className="hidden w-56 shrink-0 flex-col gap-5 border-e border-line bg-surface p-3 xl:flex">
      <p className="m-0 flex items-center gap-2 px-2 pt-1 font-display text-lg font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">✉</span>Postbox</p>
      <Button onClick={() => toast("The compose window opens here in your app.")}>✏️ Compose</Button>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {FOLDERS.map((f) => (
          <li key={f.id}>
            <button type="button" aria-current={folder === f.id && !label ? "page" : undefined} onClick={() => { setFolder(f.id); setLabel(null); setOpenId(null); setCursor(0); }} className="flex w-full items-center gap-2 rounded-[10px] px-2 py-1.5 text-start text-sm outline-none hover:bg-sunken aria-[current=page]:bg-sunken aria-[current=page]:font-semibold focus-visible:outline-2 focus-visible:outline-focus transition-colors">
              <span aria-hidden="true">{f.icon}</span>
              <span className="flex-1">{f.name}</span>
              {f.id === "inbox" && unread ? <span className="text-xs font-bold">{unread}<span className="sr-only"> unread</span></span> : null}
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-0.5">
        <p className="m-0 px-2 pb-1 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Labels</p>
        {labels.map((l) => (
          <button key={l.id} type="button" aria-pressed={label === l.id} onClick={() => { setLabel(label === l.id ? null : l.id); setOpenId(null); }} className="flex items-center gap-2 rounded-[10px] px-2 py-1.5 text-start text-sm outline-none hover:bg-sunken aria-pressed:bg-sunken aria-pressed:font-semibold focus-visible:outline-2 focus-visible:outline-focus transition-colors">
            <span aria-hidden="true" className={`size-2.5 rounded-full ${l.color}`} />
            {l.name}
          </button>
        ))}
      </div>
      <p className="mt-auto px-2 text-xs text-fg-muted">Shortcuts: <Kbd>j</Kbd> <Kbd>k</Kbd> move · <Kbd>e</Kbd> archive · <Kbd>s</Kbd> star · <Kbd>r</Kbd> reply</p>
    </nav>
  );

  const listPane = (
    <section aria-label={FOLDERS.find((f) => f.id === folder)!.name} className="flex min-h-0 min-w-0 flex-1 flex-col border-e border-line md:w-[21rem] md:flex-none md:shrink-0 xl:w-[26rem]">
      <div className="flex flex-col gap-2 border-b border-line p-3">
        <div className="flex items-center gap-2">
          <select aria-label="Mailbox" value={folder} onChange={(e) => { setFolder(e.target.value as Folder); setOpenId(null); }} className="h-10 rounded-[12px] border-2 border-line bg-surface px-2 text-sm xl:hidden">
            {FOLDERS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <Input type="search" aria-label="Search mail" placeholder="Search mail" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1" />
          <Button size="sm" aria-label="Compose" className="xl:hidden" onClick={() => toast("The compose window opens here in your app.")}>✏️</Button>
        </div>
        {picked.length ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold">{picked.length} selected</span>
            <Button size="sm" variant="paper" onClick={() => archive(picked)}>Archive</Button>
            <Button size="sm" variant="paper" onClick={() => { patch(picked, { unread: false }); setPicked([]); }}>Mark read</Button>
            <Button size="sm" variant="ghost" onClick={() => setPicked([])}>Clear</Button>
          </div>
        ) : null}
      </div>
      <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
        {list.length === 0 ? <li className="p-8 text-center text-fg-muted">{folder === "inbox" && !q ? "Inbox zero. Nice! 🎉" : "Nothing here."}</li> : null}
        {list.map((t, i) => {
          const last = t.messages.at(-1)!;
          const who = t.folder === "sent" ? `To: ${last.to}` : t.messages.map((m) => m.from.name.split(" ")[0]).filter((v, k, a) => a.indexOf(v) === k).join(", ");
          return (
            <li key={t.id} className={`group relative flex items-start gap-2 border-b border-line px-3 py-3 ${openId === t.id ? "bg-sunken" : "hover:bg-sunken/50"}`}>
              <input type="checkbox" aria-label={`Select “${t.subject}”`} checked={picked.includes(t.id)} onChange={() => setPicked((p) => (p.includes(t.id) ? p.filter((x) => x !== t.id) : [...p, t.id]))} className="mt-1 size-4 shrink-0 accent-[var(--yay-color-primary)]" />
              <button type="button" aria-pressed={t.starred} aria-label={t.starred ? `Unstar “${t.subject}”` : `Star “${t.subject}”`} onClick={() => patch([t.id], { starred: !t.starred })} className={`mt-0.5 shrink-0 rounded-[6px] outline-none focus-visible:outline-2 focus-visible:outline-focus ${t.starred ? "" : "opacity-40 grayscale"}`}>⭐</button>
              <button
                type="button"
                ref={(el) => { rowRefs.current[i] = el; }}
                onFocus={() => setCursor(i)}
                onClick={() => openThread(t)}
                className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-[8px] text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <span className="flex items-baseline gap-2">
                  <span className={`min-w-0 flex-1 truncate text-sm ${t.unread ? "font-bold" : ""}`}>{t.unread ? <span className="sr-only">Unread, </span> : null}{who}{t.messages.length > 1 ? <span className="font-normal text-fg-muted"> {t.messages.length}</span> : null}</span>
                  <span className={`shrink-0 text-xs ${t.unread ? "font-bold text-fg" : "text-fg-muted"}`}><Timestamp date={last.at} /></span>
                </span>
                <span className={`truncate text-sm ${t.unread ? "font-semibold" : ""}`}>{t.subject}</span>
                <span className="truncate text-sm text-fg-muted">{last.body.replace(/\s+/g, " ")}</span>
                {t.labels.length || t.snoozedUntil ? (
                  <span className="mt-1 flex flex-wrap gap-1">
                    {t.snoozedUntil ? <span className="rounded-pill bg-sunken px-2 text-xs">⏰ {t.snoozedUntil}</span> : null}
                    {t.labels.map((l) => {
                      const L = labels.find((x) => x.id === l)!;
                      return <span key={l} className="flex items-center gap-1 rounded-pill border border-line px-2 text-xs"><span aria-hidden="true" className={`size-2 rounded-full ${L.color}`} />{L.name}</span>;
                    })}
                  </span>
                ) : null}
              </button>
              {t.unread ? <span aria-hidden="true" className="absolute start-0 top-4 h-6 w-1 rounded-e-full bg-primary" /> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );

  const reader = open ? (
    <article aria-labelledby="subject" className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-4 py-2">
        {!wide ? <Button size="sm" variant="ghost" onClick={() => setOpenId(null)}>← Back</Button> : null}
        <Button size="sm" variant="ghost" onClick={() => archive([open.id])}>🗄️ Archive</Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button size="sm" variant="ghost">⏰ Snooze</Button></DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {["Later today", "Tomorrow", "This weekend", "Next week"].map((s) => <DropdownMenuItem key={s} onSelect={() => snooze(open, s)}>{s}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button size="sm" variant="ghost" aria-pressed={open.starred} onClick={() => patch([open.id], { starred: !open.starred })}>{open.starred ? "⭐ Starred" : "☆ Star"}</Button>
        <Button size="sm" variant="ghost" onClick={() => { patch([open.id], { unread: true }); setOpenId(null); }}>Mark unread</Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-8">
        <h2 id="subject" className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em]">{open.subject}</h2>
        <div className="my-4">
          {summary?.id === open.id ? (
            <div className="rounded-card border-2 border-line bg-sunken p-4">
              <p className="m-0 mb-1 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">✨ Summary</p>
              <StreamingText text={open.summary} streaming={summary.streaming} />
            </div>
          ) : (
            <Button size="sm" variant="paper" onClick={() => { setSummary({ id: open.id, streaming: true }); setTimeout(() => setSummary((s) => (s ? { ...s, streaming: false } : s)), 1600); }}>
              ✨ Summarise this thread
            </Button>
          )}
        </div>
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {open.messages.map((m, i) => {
            const isOpen = expanded.includes(i);
            return (
              <li key={i} className="rounded-card border-2 border-line bg-surface">
                <button type="button" aria-expanded={isOpen} onClick={() => setExpanded((e) => (isOpen ? e.filter((x) => x !== i) : [...e, i]))} className="flex w-full items-center gap-3 rounded-[inherit] p-3 text-start outline-none hover:bg-sunken/50 focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                  <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={m.from.tone}>{m.from.initials}</AvatarFallback></Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{m.from.name}{m.from.email === me.email ? " (you)" : ""}</span>
                    <span className="block truncate text-xs text-fg-muted">{isOpen ? `to ${m.to}` : m.body.replace(/\s+/g, " ")}</span>
                  </span>
                  <span className="shrink-0 text-xs text-fg-muted"><Timestamp date={m.at} format="datetime" /></span>
                </button>
                {isOpen ? <p className="m-0 whitespace-pre-line px-4 pb-4 ps-14 leading-relaxed">{m.body}</p> : null}
              </li>
            );
          })}
        </ol>
        <form className="mt-4 flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label htmlFor="reply" className="text-sm font-semibold">Reply to {open.messages[0]!.from.email === me.email ? open.messages[0]!.to : open.messages.at(-1)!.from.name}</label>
          <Textarea id="reply" ref={replyRef} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write your reply…" onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} />
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-fg-muted"><Kbd>⌘</Kbd> <Kbd>Enter</Kbd> to send</span>
            <Button type="submit" disabled={!reply.trim()}>Send</Button>
          </div>
        </form>
      </div>
    </article>
  ) : (
    <div className="hidden flex-1 place-items-center text-fg-muted md:grid">
      <p className="m-0">Pick a conversation to read it.</p>
    </div>
  );

  return (
    <main className="flex h-dvh">
      <h1 className="sr-only">Postbox inbox</h1>
      {sidebar}
      {wide || !open ? listPane : null}
      {wide || open ? reader : null}
    </main>
  );
};

const InboxPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Postbox /></ClientOnly>;

export default InboxPage;
