"use client";

import { useMemo, useState } from "react";
import { Avatar, AvatarFallback, Button, ClientOnly, Skeleton, Switch, Tabs, TabsList, TabsTrigger, Timestamp, toast } from "@yaykit/ui";

type Kind = "mention" | "assigned" | "comment" | "system" | "access";
interface Note {
  id: string;
  kind: Kind;
  who: { name: string; initials: string; tone: "tomato" | "sky" | "berry" | "mint" | "sunny" } | null;
  text: string;
  where: string;
  at: Date;
  read: boolean;
  /** Access requests need an answer. */
  answer?: "approved" | "declined";
}

const h = (n: number) => new Date(Date.now() - n * 3_600_000);
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const };
const mia = { name: "Mia Chen", initials: "MC", tone: "berry" as const };
const leo = { name: "Leo Adler", initials: "LA", tone: "mint" as const };
const nora = { name: "Nora Stone", initials: "NS", tone: "sunny" as const };

const seed: Note[] = [
  { id: "n1", kind: "mention", who: sam, text: "mentioned you: “@amy can you check the banner copy before 3?”", where: "Website relaunch", at: h(0.3), read: false },
  { id: "n2", kind: "access", who: nora, text: "asked to join Brand refresh as an Editor", where: "Brand refresh", at: h(1.2), read: false },
  { id: "n3", kind: "assigned", who: leo, text: "assigned you “Accessibility pass”, due Friday", where: "Website relaunch", at: h(3), read: false },
  { id: "n4", kind: "comment", who: mia, text: "commented on “New sticker mascot”: “Love the second version!”", where: "Brand refresh", at: h(5), read: true },
  { id: "n5", kind: "system", who: null, text: "Your export “November report.csv” is ready to download", where: "Reports", at: h(20), read: false },
  { id: "n6", kind: "mention", who: mia, text: "mentioned you in “Launch plan”: “@amy owns the email”", where: "Pages", at: h(27), read: true },
  { id: "n7", kind: "assigned", who: sam, text: "asked you to review “Pricing page copy”", where: "Website relaunch", at: h(30), read: true },
  { id: "n8", kind: "system", who: null, text: "Payment received — thanks! Invoice INV-0012 is paid", where: "Billing", at: h(80), read: true },
];

const icon: Record<Kind, string> = { mention: "@", assigned: "✓", comment: "💬", system: "🔔", access: "🔑" };
const TABS = [
  { id: "all", label: "All", match: () => true },
  { id: "mentions", label: "Mentions", match: (n: Note) => n.kind === "mention" },
  { id: "assigned", label: "Assigned", match: (n: Note) => n.kind === "assigned" || n.kind === "access" },
  { id: "updates", label: "Updates", match: (n: Note) => n.kind === "comment" || n.kind === "system" },
];

const group = (d: Date) => {
  const t = new Date();
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = (day(t) - day(d)) / 86_400_000;
  return diff === 0 ? "Today" : diff === 1 ? "Yesterday" : "Earlier";
};

const Inbox = () => {
  const [notes, setNotes] = useState(seed);
  const [tab, setTab] = useState("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const shown = useMemo(() => notes.filter((n) => TABS.find((t) => t.id === tab)!.match(n) && (!unreadOnly || !n.read)), [notes, tab, unreadOnly]);
  const groups = ["Today", "Yesterday", "Earlier"].map((g) => ({ g, items: shown.filter((n) => group(n.at) === g) })).filter((x) => x.items.length);
  const set = (ids: string[], p: Partial<Note>) => setNotes((ns) => ns.map((n) => (ids.includes(n.id) ? { ...n, ...p } : n)));
  const allPicked = shown.length > 0 && shown.every((n) => picked.includes(n.id));

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Notifications</h1>
          <p className="m-0 text-fg-muted">{notes.filter((n) => !n.read).length} unread</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="paper" disabled={!notes.some((n) => !n.read)} onClick={() => { set(notes.map((n) => n.id), { read: true }); toast.success("All marked as read"); }}>Mark all as read</Button>
          <Button size="sm" variant="ghost" asChild><a href="/demo/settings">⚙️ Settings</a></Button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={(v) => { setTab(v); setPicked([]); }} className="min-w-0 max-w-full">
          <TabsList aria-label="Show" className="max-w-full overflow-x-auto">
            {TABS.map((t) => {
              const unread = notes.filter((n) => t.match(n) && !n.read).length;
              return <TabsTrigger key={t.id} value={t.id} aria-controls="notes-list">{t.label}{unread ? <span className="ms-1.5 rounded-pill bg-primary px-1.5 text-xs text-on-primary">{unread}<span className="sr-only"> unread</span></span> : null}</TabsTrigger>;
            })}
          </TabsList>
        </Tabs>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <Switch checked={unreadOnly} onCheckedChange={setUnreadOnly} aria-label="Unread only" />
          Unread only
        </label>
      </div>

      <div id="notes-list" className="contents">
      {shown.length ? (
        <div className="flex items-center gap-3 rounded-[14px] bg-sunken px-3 py-2 text-sm">
          <input type="checkbox" aria-label="Select all shown" checked={allPicked} onChange={() => setPicked(allPicked ? [] : shown.map((n) => n.id))} className="size-4 accent-[var(--yay-color-primary)]" />
          {picked.length ? (
            <>
              <span className="font-semibold">{picked.length} selected</span>
              <Button size="sm" variant="ghost" onClick={() => { set(picked, { read: true }); setPicked([]); }}>Mark read</Button>
              <Button size="sm" variant="ghost" onClick={() => { setNotes((ns) => ns.filter((n) => !picked.includes(n.id))); toast.success(`${picked.length} archived`); setPicked([]); }}>Archive</Button>
            </>
          ) : <span className="text-fg-muted">Select to mark read or archive</span>}
        </div>
      ) : null}

      {groups.map(({ g, items }) => (
        <section key={g} aria-labelledby={`g-${g}`} className="flex flex-col gap-2">
          <h2 id={`g-${g}`} className="m-0 text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">{g}</h2>
          <ul className="m-0 flex list-none flex-col overflow-hidden rounded-card border-2 border-line bg-surface p-0">
            {items.map((n) => (
              <li key={n.id} className={`relative flex gap-3 border-b border-line px-4 py-3 last:border-0 ${n.read ? "" : "bg-primary/5"}`}>
                <input type="checkbox" aria-label={`Select: ${n.who?.name ?? ""} ${n.text}`} checked={picked.includes(n.id)} onChange={() => setPicked((p) => (p.includes(n.id) ? p.filter((x) => x !== n.id) : [...p, n.id]))} className="mt-2.5 size-4 shrink-0 accent-[var(--yay-color-primary)]" />
                <span className="relative shrink-0">
                  {n.who ? <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={n.who.tone}>{n.who.initials}</AvatarFallback></Avatar> : <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-sunken">🍋</span>}
                  <span aria-hidden="true" className="absolute -bottom-1 -end-1 grid size-4 place-items-center rounded-full border-2 border-surface bg-fg text-[8px] font-bold text-surface">{icon[n.kind]}</span>
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <button type="button" onClick={() => { if (!n.read) set([n.id], { read: true }); toast(`Opens “${n.where}”`); }} className="rounded-[6px] text-start text-sm outline-none focus-visible:outline-2 focus-visible:outline-focus">
                    {!n.read ? <span className="sr-only">Unread: </span> : null}
                    {n.who ? <strong>{n.who.name} </strong> : null}{n.text}
                  </button>
                  <span className="text-xs text-fg-muted">{n.where} · <Timestamp date={n.at} /></span>
                  {n.kind === "access" ? (
                    n.answer ? (
                      <p role="status" className={`m-0 text-sm font-semibold ${n.answer === "approved" ? "text-success" : "text-fg-muted"}`}>{n.answer === "approved" ? "✓ Approved — Nora can edit now" : "Declined"}</p>
                    ) : (
                      <span className="flex gap-2">
                        <Button size="sm" onClick={() => set([n.id], { answer: "approved", read: true })}>Approve</Button>
                        <Button size="sm" variant="paper" onClick={() => set([n.id], { answer: "declined", read: true })}>Decline</Button>
                      </span>
                    )
                  ) : null}
                </div>
                {!n.read ? <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-primary" /> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-card border-2 border-dashed border-line p-10 text-center">
          <span aria-hidden="true" className="text-4xl">🎉</span>
          <p className="m-0 font-display text-lg font-extrabold">You're all caught up</p>
          <p className="m-0 text-sm text-fg-muted">{unreadOnly ? "No unread notifications here." : "Nothing here yet."}</p>
        </div>
      ) : null}
      </div>
    </main>
  );
};

const NotificationsPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-3xl rounded-card" />}><Inbox /></ClientOnly>;

export default NotificationsPage;
