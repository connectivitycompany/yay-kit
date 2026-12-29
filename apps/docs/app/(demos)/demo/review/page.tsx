"use client";

import { useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Button,
  ClientOnly,
  DiffViewer,
  Markdown,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  diffLines,
  toast,
} from "@yaykit/ui";
import { files, pr } from "./_lib/pr";

type Note = { who: string; initials: string; text: string };
type Verdict = "comment" | "approve" | "changes";

const Review = () => {
  const [notes, setNotes] = useState<Record<string, Note[]>>({
    "packages/tokens/src/themes.css|new:9": [{ who: "Sam Lee", initials: "SL", text: "Does burgundy as accent clash with danger red? Maybe check contrast." }],
  });
  const [draftAt, setDraftAt] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [verdict, setVerdict] = useState<Verdict>("comment");
  const [summary, setSummary] = useState("");
  const [state, setState] = useState<"open" | "approved" | "changes" | "merged">("open");
  const [timeline, setTimeline] = useState<{ who: string; what: string }[]>([{ who: "Sam Lee", what: "left 1 comment" }]);
  const [viewed, setViewed] = useState<string[]>([]);

  const stats = files.map((f) => {
    const d = diffLines(f.old, f.new);
    return { name: f.name, add: d.filter((l) => l.kind === "add").length, del: d.filter((l) => l.kind === "del").length };
  });
  const adds = stats.reduce((a, s) => a + s.add, 0);
  const dels = stats.reduce((a, s) => a + s.del, 0);
  const commentCount = Object.values(notes).reduce((a, n) => a + n.length, 0);
  const failing = pr.checks.filter((c) => !c.ok).length;
  const badge = { open: ["Open", "bg-success text-on-success"], approved: ["Approved", "bg-success text-on-success"], changes: ["Changes requested", "bg-danger text-on-danger"], merged: ["Merged", "bg-[#6c67ad] text-white"] }[state];

  const annotations = (file: string) =>
    Object.fromEntries(
      Object.keys({ ...notes, ...(draftAt?.startsWith(file) ? { [draftAt]: [] } : {}) })
        .filter((k) => k.startsWith(`${file}|`))
        .map((k) => [
          k.split("|")[1]!,
          <div key={k} className="flex flex-col gap-3">
            {(notes[k] ?? []).map((n, i) => (
              <div key={i} className="flex gap-2">
                <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={n.who === "You" ? "tomato" : "sky"}>{n.initials}</AvatarFallback></Avatar>
                <p className="m-0"><strong>{n.who}</strong> {n.text}</p>
              </div>
            ))}
            {draftAt === k ? (
              <form
                className="flex flex-col gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  setNotes((x) => ({ ...x, [k]: [...(x[k] ?? []), { who: "You", initials: "ME", text: draft.trim() }] }));
                  setDraft("");
                  setDraftAt(null);
                }}
              >
                <label htmlFor="line-comment" className="sr-only">Comment on this line</label>
                <Textarea id="line-comment" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Leave a comment" onKeyDown={(e) => { if (e.key === "Escape") setDraftAt(null); }} />
                <span className="flex justify-end gap-2"><Button size="sm" variant="ghost" type="button" onClick={() => setDraftAt(null)}>Cancel</Button><Button size="sm" type="submit">Comment</Button></span>
              </form>
            ) : null}
          </div>,
        ]),
    );

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-2 border-b border-line pb-4">
        <h1 className="m-0 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">{pr.title} <span className="font-normal text-fg-muted">#{pr.number}</span></h1>
        <p className="m-0 flex flex-wrap items-center gap-2 text-sm">
          <span className={`rounded-pill px-2.5 py-0.5 text-xs font-bold ${badge[1]}`}>{badge[0]}</span>
          <strong>{pr.author}</strong> wants to merge <code className="rounded-[6px] bg-sunken px-1.5 font-mono">{pr.from}</code> into <code className="rounded-[6px] bg-sunken px-1.5 font-mono">{pr.into}</code> · {pr.opened}
          <span className="font-semibold"><span className="text-success">+{adds}</span> <span className="text-danger">−{dels}</span></span>
        </p>
      </header>

      <Tabs defaultValue="files">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList aria-label="Pull request">
            <TabsTrigger value="conversation">Conversation ({commentCount})</TabsTrigger>
            <TabsTrigger value="files">Files changed ({files.length})</TabsTrigger>
          </TabsList>
          {state !== "merged" ? (
            <Popover>
              <PopoverTrigger asChild><Button>Review changes</Button></PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <form
                  className="flex flex-col gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setTimeline((t) => [...t, { who: "You", what: verdict === "approve" ? "approved these changes" : verdict === "changes" ? "requested changes" : "reviewed" }]);
                    if (verdict === "approve") setState("approved");
                    if (verdict === "changes") setState("changes");
                    if (summary.trim()) setNotes((x) => ({ ...x, "summary|": [...(x["summary|"] ?? []), { who: "You", initials: "ME", text: summary.trim() }] }));
                    setSummary("");
                    toast.success(verdict === "approve" ? "Approved ✓" : verdict === "changes" ? "Changes requested" : "Review sent");
                  }}
                >
                  <label htmlFor="review-summary" className="text-sm font-bold">Your review</label>
                  <Textarea id="review-summary" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Overall thoughts (optional)" />
                  <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0 text-sm">
                    <legend className="sr-only">Verdict</legend>
                    {([["comment", "Comment", "Feedback without approving"], ["approve", "Approve", "Good to merge"], ["changes", "Request changes", "Must be fixed before merging"]] as const).map(([v, l, d]) => (
                      <label key={v} className="flex items-start gap-2">
                        <input type="radio" name="verdict" checked={verdict === v} onChange={() => setVerdict(v)} className="mt-1 size-4 accent-[var(--yay-color-primary)]" />
                        <span><span className="block font-semibold">{l}</span><span className="text-fg-muted">{d}</span></span>
                      </label>
                    ))}
                  </fieldset>
                  <Button type="submit">Submit review</Button>
                </form>
              </PopoverContent>
            </Popover>
          ) : null}
        </div>

        <TabsContent value="conversation" className="grid gap-5 pt-5 lg:grid-cols-[1fr_18rem] lg:items-start">
          <div className="flex flex-col gap-4">
            <article className="rounded-card border-2 border-line bg-surface">
              <p className="m-0 border-b border-line bg-sunken px-4 py-2 text-sm"><strong>{pr.author}</strong> opened this {pr.opened}</p>
              <Markdown className="p-4">{pr.body}</Markdown>
            </article>
            <ol className="m-0 flex list-none flex-col gap-2 border-s-2 border-line p-0 ps-4">
              {timeline.map((t, i) => <li key={i} className="text-sm"><strong>{t.who}</strong> {t.what}</li>)}
              {(notes["summary|"] ?? []).map((n, i) => <li key={`s${i}`} className="rounded-card border-2 border-line bg-surface p-3 text-sm"><strong>{n.who}:</strong> {n.text}</li>)}
            </ol>
            <section aria-labelledby="checks-h" className="rounded-card border-2 border-line bg-surface p-4">
              <h2 id="checks-h" className="m-0 mb-2 text-base font-bold">{failing ? `${failing} check failing` : "All checks passed"}</h2>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                {pr.checks.map((c) => (
                  <li key={c.name} className="flex items-center gap-2">
                    <span className={`grid size-5 place-items-center rounded-full text-[10px] font-bold ${c.ok ? "bg-success text-on-success" : "bg-danger text-on-danger"}`}><span aria-hidden="true">{c.ok ? "✓" : "✕"}</span><span className="sr-only">{c.ok ? "Passed" : "Failed"}</span></span>
                    <span className="flex-1">{c.name}{c.note ? <span className="block text-xs text-fg-muted">{c.note}</span> : null}</span>
                    <span className="text-xs text-fg-muted">{c.time}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <Button disabled={state !== "approved"} onClick={() => { setState("merged"); setTimeline((t) => [...t, { who: "You", what: `merged into ${pr.into}` }]); toast.success("Merged 🎉"); }}>Merge</Button>
                <span className="text-sm text-fg-muted">{state === "merged" ? "Merged." : state === "approved" ? (failing ? "Approved — but a check is failing. Merge anyway?" : "Ready to merge.") : "Needs an approving review first."}</span>
              </div>
            </section>
          </div>
          <aside aria-label="Details" className="flex flex-col gap-3 text-sm">
            <p className="m-0"><span className="block text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Reviewers</span>Sam Lee · You</p>
            <p className="m-0"><span className="block text-xs font-bold uppercase tracking-[0.08em] text-fg-muted">Labels</span>design, tokens</p>
          </aside>
        </TabsContent>

        <TabsContent value="files" className="grid gap-5 pt-5 lg:grid-cols-[16rem_1fr] lg:items-start">
          <nav aria-label="Files" className="lg:sticky lg:top-6">
            <p className="m-0 mb-2 text-sm text-fg-muted">{viewed.length} of {files.length} viewed</p>
            <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
              {stats.map((s) => (
                <li key={s.name}>
                  <a href={`#file-${s.name.replace(/\W/g, "-")}`} className="flex items-center gap-2 rounded-[8px] px-2 py-1.5 no-underline outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                    <span aria-hidden="true">{viewed.includes(s.name) ? "✓" : "📄"}</span>
                    <span className="min-w-0 flex-1 truncate font-mono text-xs">{s.name.split("/").pop()}</span>
                    <span className="text-xs"><span className="text-success">+{s.add}</span> <span className="text-danger">−{s.del}</span></span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex min-w-0 flex-col gap-5">
            <h2 className="sr-only">Changed files</h2>
            {files.map((f) => (
              <div key={f.name} id={`file-${f.name.replace(/\W/g, "-")}`} className="flex scroll-mt-6 flex-col gap-2">
                <label className="flex items-center gap-2 self-end text-sm">
                  <input type="checkbox" checked={viewed.includes(f.name)} onChange={() => setViewed((v) => (v.includes(f.name) ? v.filter((x) => x !== f.name) : [...v, f.name]))} className="size-4 accent-[var(--yay-color-success)]" />
                  Viewed
                </label>
                {viewed.includes(f.name) ? (
                  <p className="m-0 rounded-card border-2 border-line bg-surface px-4 py-3 font-mono text-sm text-fg-muted">{f.name} — marked as viewed</p>
                ) : (
                  <DiffViewer filename={f.name} oldText={f.old} newText={f.new} annotations={annotations(f.name)} onAddComment={(lineKey) => { setDraftAt(`${f.name}|${lineKey}`); setDraft(""); }} />
                )}
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
};

const ReviewPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-6xl rounded-card" />}><Review /></ClientOnly>;

export default ReviewPage;
