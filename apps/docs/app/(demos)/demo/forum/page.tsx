"use client";

import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  ClientOnly,
  CommentThread,
  CookieConsent,
  Leaderboard,
  NotificationCenter,
  Poll,
  Skeleton,
  Timestamp,
  addReply,
  toast,
  type AppNotification,
} from "@yaykit/ui";
import { categories, forumName, leaders, notifications as seedNotes, threads as seedThreads, type Thread } from "./_lib/data";

const me = { name: "Gor M.", initials: "GM", tone: "tomato" as const };
const CONSENT = "sticker-club-cookies";

const Forum = () => {
  const [threads, setThreads] = useState<Thread[]>(seedThreads);
  const [open, setOpen] = useState<string | null>(null);
  const [cat, setCat] = useState("All");
  const [notes, setNotes] = useState<AppNotification[]>(seedNotes);
  const [askConsent, setAskConsent] = useState(false);
  useEffect(() => {
    try {
      setAskConsent(!localStorage.getItem(CONSENT));
    } catch {}
  }, []);

  const thread = threads.find((t) => t.id === open);
  const list = threads.filter((t) => cat === "All" || t.category === cat).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  const count = (t: Thread) => {
    const n = (cs: Thread["comments"]): number => cs.reduce((a, c) => a + 1 + n(c.replies ?? []), 0);
    return n(t.comments);
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between gap-3">
        <button type="button" onClick={() => setOpen(null)} className="flex items-center gap-2 rounded-pill font-display text-xl font-extrabold outline-none focus-visible:outline-2 focus-visible:outline-focus">
          <span aria-hidden="true">✂️</span>{forumName}
        </button>
        <div className="flex items-center gap-2">
          <NotificationCenter
            notifications={notes}
            onRead={(id) => setNotes((n) => n.map((x) => (x.id === id ? { ...x, read: true } : x)))}
            onReadAll={() => setNotes((n) => n.map((x) => ({ ...x, read: true })))}
            onOpen={(n) => n.id === "n1" && setOpen("t1")}
          />
          <Avatar size="sm"><AvatarFallback tone={me.tone}>{me.initials}</AvatarFallback></Avatar>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
        <main className="flex min-w-0 flex-col gap-4">
          {thread ? (
            <article aria-labelledby="thread-title" className="flex flex-col gap-5">
              <Button variant="ghost" size="sm" className="self-start" onClick={() => setOpen(null)}>← All threads</Button>
              <header className="flex flex-col gap-2">
                <Badge variant="paper" className="self-start">{thread.category}</Badge>
                <h1 id="thread-title" className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{thread.title}</h1>
                <p className="m-0 flex items-center gap-2 text-sm text-fg-muted">
                  <Avatar size="sm"><AvatarFallback tone={thread.author.tone}>{thread.author.initials}</AvatarFallback></Avatar>
                  {thread.author.name} · <Timestamp date={thread.at} />
                </p>
              </header>
              <p className="m-0 text-lg">{thread.body}</p>
              {thread.poll ? <Poll question={thread.poll.question} options={thread.poll.options} meta="closes Friday" /> : null}
              <CommentThread
                comments={thread.comments}
                onReply={(parent, text) => {
                  setThreads((ts) => ts.map((t) => (t.id === thread.id ? { ...t, comments: addReply(t.comments, parent, { id: `n${Date.now()}`, author: me, at: new Date(), text }) } : t)));
                  toast.success("Reply posted");
                }}
              />
            </article>
          ) : (
            <>
              <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Threads</h1>
              <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className="rounded-pill border-2 border-line px-3 py-1 text-sm font-semibold outline-none aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-surface hover:border-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                    {c}
                  </button>
                ))}
              </div>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {list.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => setOpen(t.id)} className="flex w-full gap-3 rounded-card border-2 border-line bg-surface p-4 text-start outline-none hover:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus transition-colors">
                      <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={t.author.tone}>{t.author.initials}</AvatarFallback></Avatar>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="font-semibold">{t.pinned ? <><span aria-hidden="true">📌</span><span className="sr-only">Pinned:</span>{" "}</> : null}{t.title}</span>
                        <span className="text-sm text-fg-muted">{t.category} · {t.author.name} · <Timestamp date={t.at} /></span>
                      </span>
                      <span className="shrink-0 self-center text-sm font-semibold tabular-nums"><span aria-hidden="true">💬 </span>{count(t)}<span className="sr-only"> replies</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </main>
        <aside aria-label="This month" className="flex flex-col gap-4">
          <Card className="p-5"><h2 className="sr-only">Leaderboard</h2><Leaderboard title="Top members this month" entries={leaders} limit={4} unit="points" /></Card>
          <Card className="flex flex-col gap-2 p-5 text-sm">
            <h2 className="m-0 font-display text-base font-extrabold">House rules</h2>
            <p className="m-0 text-fg-muted">Be kind. Credit the artist. No selling in threads — use Swaps.</p>
          </Card>
        </aside>
      </div>

      {askConsent ? (
        <CookieConsent
          policyHref="#"
          onDecide={(allowed) => {
            try {
              localStorage.setItem(CONSENT, JSON.stringify(allowed));
            } catch {}
            setAskConsent(false);
            toast(`Saved: ${allowed.join(", ")}`);
          }}
        />
      ) : null}
    </div>
  );
};

const Page = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-5xl rounded-card" />}><Forum /></ClientOnly>;

export default Page;
