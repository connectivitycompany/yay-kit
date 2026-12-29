"use client";

import { useMemo, useState } from "react";
import {
  Button,
  ClientOnly,
  CommentThread,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Field,
  Input,
  NativeSelect,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  UpvoteButton,
  addReply,
  toast,
  type Comment,
} from "@yaykit/ui";

type Status = "open" | "planned" | "progress" | "shipped" | "declined";
interface Idea { id: string; title: string; body: string; votes: number; voted?: boolean; status: Status; tag: string; author: string; comments: Comment[]; age: number }

const STATUS: Record<Status, { label: string; tone: string }> = {
  open: { label: "Open", tone: "bg-sunken text-fg" },
  planned: { label: "Planned", tone: "bg-sky/30 text-fg" },
  progress: { label: "In progress", tone: "bg-[var(--yay-color-warning,var(--yay-color-accent))] text-[var(--yay-color-on-warning,var(--yay-color-on-accent))]" },
  shipped: { label: "Shipped", tone: "bg-success text-on-success" },
  declined: { label: "Not now", tone: "bg-sunken text-fg-muted" },
};
const sam = { name: "Sam Lee", initials: "SL", tone: "sky" as const };
const team = { name: "Lemon team", initials: "LT", tone: "mint" as const };
const at = (d: number) => new Date(Date.now() - d * 86_400_000);

const seed: Idea[] = [
  { id: "i1", title: "Dark mode for the sticker editor", body: "I design late at night — the white canvas is blinding.", votes: 142, status: "progress", tag: "Editor", author: "Mia", age: 40, comments: [{ id: "c1", author: sam, at: at(10), text: "Yes please! Even a dim mode would help.", likes: 8 }, { id: "c2", author: team, badge: "Team", at: at(3), text: "Working on it now — expect a beta in two weeks." }] },
  { id: "i2", title: "Export stickers as SVG", body: "So I can send them to my own printer.", votes: 97, status: "planned", tag: "Export", author: "Leo", age: 25, comments: [] },
  { id: "i3", title: "Bulk order discount", body: "Cheaper per sticker above 500.", votes: 64, status: "shipped", tag: "Shop", author: "Café Lavash", age: 60, comments: [] },
  { id: "i4", title: "Holo + glitter on the same sticker", body: "Mixed finishes on one design.", votes: 51, status: "open", tag: "Printing", author: "Nora", age: 4, comments: [] },
  { id: "i5", title: "Share a sticker sheet with a link", body: "Let friends see a sheet before it's printed.", votes: 38, status: "planned", tag: "Sharing", author: "Sam", age: 12, comments: [] },
  { id: "i6", title: "Apple Pay at checkout", body: "Faster on my phone.", votes: 33, status: "shipped", tag: "Shop", author: "Amy", age: 90, comments: [] },
  { id: "i7", title: "Print on t-shirts", body: "Same designs on clothes.", votes: 12, status: "declined", tag: "Printing", author: "Kenji", age: 30, comments: [{ id: "c3", author: team, badge: "Team", at: at(20), text: "Not for now — we want to be great at stickers first. We'll look again next year." }] },
];

const changelog = [
  { date: "Dec 2, 2026", title: "Bulk discounts are here", tag: "Shop", body: "Orders of 500+ stickers now cost 20% less per sticker. It's applied automatically at checkout." },
  { date: "Nov 18, 2026", title: "Apple Pay", tag: "Shop", body: "Pay with Apple Pay on iPhone, iPad and Mac." },
  { date: "Nov 3, 2026", title: "Faster sticker previews", tag: "Editor", body: "Previews now load about 3× faster on slow connections." },
];

const me = { name: "You", initials: "ME", tone: "tomato" as const };

const Ideas = () => {
  const [ideas, setIdeas] = useState(seed);
  const [sort, setSort] = useState<"top" | "new">("top");
  const [filter, setFilter] = useState<Status | "">("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: "", body: "" });

  const vote = (id: string, on: boolean) => setIdeas((xs) => xs.map((i) => (i.id === id ? { ...i, voted: on, votes: i.votes + (on ? 1 : -1) } : i)));
  const list = useMemo(() => ideas.filter((i) => !filter || i.status === filter).sort((a, b) => (sort === "top" ? b.votes - a.votes : a.age - b.age)), [ideas, sort, filter]);
  const similar = draft.title.trim().length > 2 ? ideas.filter((i) => draft.title.toLowerCase().split(/\s+/).filter((w) => w.length > 3).some((w) => i.title.toLowerCase().includes(w))).slice(0, 3) : [];
  const open = ideas.find((i) => i.id === openId) ?? null;

  const row = (i: Idea, compact = false) => (
    <li key={i.id} className={`flex items-start gap-3 rounded-card border-2 border-line bg-surface ${compact ? "p-3" : "p-4"}`}>
      <UpvoteButton label={i.title} count={i.votes} voted={!!i.voted} onVotedChange={(on) => vote(i.id, on)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <button type="button" onClick={() => setOpenId(i.id)} className="rounded-[6px] text-start font-semibold outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus transition-colors">{i.title}</button>
        {!compact ? <p className="m-0 line-clamp-2 text-sm text-fg-muted">{i.body}</p> : null}
        <span className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-pill px-2 py-0.5 font-bold ${STATUS[i.status].tone}`}>{STATUS[i.status].label}</span>
          <span className="text-fg-muted">{i.tag}</span>
          {i.comments.length ? <span className="text-fg-muted">💬 {i.comments.length}<span className="sr-only"> comments</span></span> : null}
        </span>
      </div>
    </li>
  );

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-1">
        <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true">💡</span>Lemon Ideas</p>
        <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Help us decide what to build</h1>
        <p className="m-0 text-fg-muted">Vote for what matters to you, or suggest something new.</p>
      </header>

      <Tabs defaultValue="ideas">
        <TabsList aria-label="Board">
          <TabsTrigger value="ideas">Ideas</TabsTrigger>
          <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
          <TabsTrigger value="changelog">What's new</TabsTrigger>
        </TabsList>

        <TabsContent value="ideas" className="grid gap-6 pt-5 lg:grid-cols-[1fr_20rem] lg:items-start">
          <section aria-labelledby="ideas-h" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="ideas-h" className="m-0 me-auto text-base font-bold">{list.length} ideas</h2>
              <NativeSelect aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as "top" | "new")} className="w-32"><option value="top">Top</option><option value="new">Newest</option></NativeSelect>
              <NativeSelect aria-label="Status" value={filter} onChange={(e) => setFilter(e.target.value as Status | "")} className="w-36">
                <option value="">Any status</option>
                {(Object.keys(STATUS) as Status[]).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
              </NativeSelect>
            </div>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">{list.map((i) => row(i))}</ul>
          </section>
          <form
            className="flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-5 lg:sticky lg:top-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.title.trim()) { toast.danger("Give your idea a short title"); return; }
              setIdeas((xs) => [{ id: `n${Date.now()}`, title: draft.title.trim(), body: draft.body.trim(), votes: 1, voted: true, status: "open", tag: "New", author: "You", age: 0, comments: [] }, ...xs]);
              setDraft({ title: "", body: "" });
              setSort("new");
              toast.success("Thanks! Your idea is posted");
            }}
          >
            <h2 className="m-0 text-base font-bold">Suggest an idea</h2>
            <Field label="Title"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Short and clear" /></Field>
            {similar.length ? (
              <div className="flex flex-col gap-2 rounded-[12px] bg-sunken p-3" aria-live="polite">
                <p className="m-0 text-sm font-semibold">Is it one of these? Vote instead:</p>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">{similar.map((i) => row(i, true))}</ul>
              </div>
            ) : null}
            <Field label="Details" hint="What would it help you do?"><Textarea rows={3} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></Field>
            <Button type="submit">Post idea</Button>
          </form>
        </TabsContent>

        <TabsContent value="roadmap" className="pt-5">
          <div className="grid gap-4 md:grid-cols-3">
            {(["planned", "progress", "shipped"] as Status[]).map((s) => (
              <section key={s} aria-labelledby={`col-${s}`} className="flex flex-col gap-2 rounded-card bg-sunken p-3">
                <h2 id={`col-${s}`} className="m-0 flex items-center gap-2 px-1 text-sm font-bold"><span className={`rounded-pill px-2 py-0.5 text-xs ${STATUS[s].tone}`}>{STATUS[s].label}</span>{ideas.filter((i) => i.status === s).length}</h2>
                <ul className="m-0 flex list-none flex-col gap-2 p-0">{ideas.filter((i) => i.status === s).sort((a, b) => b.votes - a.votes).map((i) => row(i, true))}</ul>
              </section>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="changelog" className="pt-5">
          <ol className="m-0 flex max-w-2xl list-none flex-col gap-6 p-0">
            {changelog.map((c) => (
              <li key={c.title} className="flex flex-col gap-1 border-s-2 border-line ps-5">
                <time className="text-sm font-semibold text-fg-muted">{c.date}</time>
                <h2 className="m-0 font-display text-xl font-extrabold">{c.title}</h2>
                <span className="self-start rounded-pill bg-success px-2 text-xs font-bold text-on-success">{c.tag}</span>
                <p className="m-0 text-fg-muted">{c.body}</p>
              </li>
            ))}
          </ol>
        </TabsContent>
      </Tabs>

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpenId(null)}>
        <DrawerContent side="right" className="w-full max-w-lg overflow-y-auto p-0">
          <DrawerHeader className="px-5 pt-5"><DrawerTitle>{open?.title}</DrawerTitle></DrawerHeader>
          {open ? (
            <div className="flex flex-col gap-4 px-5 pb-6">
              <div className="flex items-start gap-3">
                <UpvoteButton label={open.title} count={open.votes} voted={!!open.voted} onVotedChange={(on) => vote(open.id, on)} />
                <div className="flex flex-col gap-1">
                  <span className={`self-start rounded-pill px-2 py-0.5 text-xs font-bold ${STATUS[open.status].tone}`}>{STATUS[open.status].label}</span>
                  <p className="m-0">{open.body}</p>
                  <p className="m-0 text-xs text-fg-muted">Suggested by {open.author} · {open.tag}</p>
                </div>
              </div>
              <CommentThread comments={open.comments} onReply={(parent, text) => setIdeas((xs) => xs.map((i) => (i.id === open.id ? { ...i, comments: addReply(i.comments, parent, { id: `c${Date.now()}`, author: me, at: new Date(), text }) } : i)))} />
            </div>
          ) : null}
        </DrawerContent>
      </Drawer>
    </main>
  );
};

const RoadmapPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-5xl rounded-card" />}><Ideas /></ClientOnly>;

export default RoadmapPage;
