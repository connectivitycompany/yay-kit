"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BlockEditor,
  Button,
  ClientOnly,
  CommentThread,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Skeleton,
  Timestamp,
  TreeView,
  addReply,
  blocksToText,
  newBlock,
  toast,
  type TreeNode,
} from "@yaykit/ui";
import { KEY, seed, type Page } from "./_lib/pages";

const ICONS = ["📄", "🍋", "🚀", "🎨", "🗓️", "🔁", "💡", "✅", "📚", "🧭"];
const me = { name: "Gor M.", initials: "GM", tone: "tomato" as const };

const Workspace = () => {
  const [pages, setPages] = useState<Page[]>(seed);
  const [loaded, setLoaded] = useState(false);
  const [current, setCurrent] = useState("launch");
  const [expanded, setExpanded] = useState<string[]>(["home", "meetings"]);
  const [navOpen, setNavOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [q, setQ] = useState("");
  const [invite, setInvite] = useState("");
  const [shared, setShared] = useState<string[]>(["sam@lemon.studio"]);
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setPages(JSON.parse(raw) as Page[]);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(pages));
    } catch {}
  }, [pages, loaded]);

  const page = pages.find((p) => p.id === current) ?? pages[0]!;
  const edit = (patch: Partial<Page>) => setPages((ps) => ps.map((p) => (p.id === page.id ? { ...p, ...patch, edited: new Date().toISOString() } : p)));

  const tree = useMemo(() => {
    const build = (parent: string | null): TreeNode[] =>
      pages.filter((p) => p.parent === parent && (!q || p.title.toLowerCase().includes(q.toLowerCase()) || blocksToText(p.blocks).toLowerCase().includes(q.toLowerCase()) || pages.some((c) => c.parent === p.id)))
        .map((p) => {
          const kids = build(p.id);
          return { id: p.id, label: p.title || "Untitled", icon: <span aria-hidden="true">{p.icon}</span>, children: kids.length ? kids : undefined };
        });
    return build(null);
  }, [pages, q]);

  const crumbs: Page[] = [];
  for (let p: Page | undefined = page; p; p = pages.find((x) => x.id === p!.parent)) crumbs.unshift(p);

  const addPage = (parent: string | null) => {
    const p: Page = { id: `p${Date.now()}`, parent, icon: "📄", title: "", blocks: [newBlock()], edited: new Date().toISOString(), comments: [] };
    setPages((ps) => [...ps, p]);
    if (parent) setExpanded((e) => [...new Set([...e, parent])]);
    setCurrent(p.id);
    setNavOpen(false);
    requestAnimationFrame(() => document.getElementById("page-title")?.focus());
  };

  const nav = (
    <nav aria-label="Pages" className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <p className="m-0 flex items-center gap-2 px-2 pt-1 font-display text-lg font-extrabold"><span aria-hidden="true">🍋</span>Lemon Studio</p>
      <Input type="search" aria-label="Search pages" placeholder="Search pages" value={q} onChange={(e) => setQ(e.target.value)} />
      <TreeView
        label="Pages"
        nodes={tree}
        selected={current}
        onSelect={(id) => { setCurrent(id); setNavOpen(false); }}
        expanded={q ? pages.map((p) => p.id) : expanded}
        onExpandedChange={setExpanded}
      />
      <Button size="sm" variant="ghost" className="justify-start" onClick={() => addPage(null)}>+ New page</Button>
    </nav>
  );

  const comments = (
    <div className="flex flex-col gap-4 overflow-y-auto p-4">
      <CommentThread
        title="Comments"
        comments={page.comments}
        onReply={(parent, text) => edit({ comments: addReply(page.comments, parent, { id: `c${Date.now()}`, author: me, at: new Date(), text }) })}
      />
    </div>
  );

  return (
    <div className="flex h-dvh">
      <aside className="hidden w-64 shrink-0 border-e border-line bg-surface md:block">{nav}</aside>
      <Drawer open={navOpen} onOpenChange={setNavOpen}>
        <DrawerContent side="left" className="p-0">
          <DrawerHeader className="sr-only"><DrawerTitle>Pages</DrawerTitle></DrawerHeader>
          {nav}
        </DrawerContent>
      </Drawer>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-line px-4 py-2">
          <button type="button" aria-label="Open pages" onClick={() => setNavOpen(true)} className="grid size-9 place-items-center rounded-[10px] border border-line outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus md:hidden transition-colors">☰</button>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="m-0 flex list-none items-center gap-1 overflow-hidden p-0 text-sm">
              {crumbs.map((c, i) => (
                <li key={c.id} className="flex min-w-0 items-center gap-1">
                  {i ? <span aria-hidden="true" className="text-fg-muted">/</span> : null}
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="truncate font-semibold">{c.icon} {c.title || "Untitled"}</span>
                  ) : (
                    <button type="button" onClick={() => setCurrent(c.id)} className="truncate rounded-[6px] px-1 text-fg-muted outline-none hover:bg-sunken hover:text-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">{c.icon} {c.title}</button>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <span className="hidden text-xs text-fg-muted sm:inline">Edited <Timestamp date={page.edited} /></span>
          <Button size="sm" variant="ghost" aria-pressed={commentsOpen} onClick={() => setCommentsOpen((v) => !v)}>
            💬 {page.comments.length || ""}<span className="sr-only"> comments</span>
          </Button>
          <Popover>
            <PopoverTrigger asChild><Button size="sm">Share</Button></PopoverTrigger>
            <PopoverContent align="end" className="flex w-80 flex-col gap-3">
              <p className="m-0 font-display font-extrabold">Share “{page.title || "Untitled"}”</p>
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(invite)) { toast.danger("Add an email address"); return; } setShared((s) => [...new Set([...s, invite.trim()])]); setInvite(""); toast.success("Invite sent"); }}>
                <Input type="email" aria-label="Email to invite" placeholder="name@example.com" value={invite} onChange={(e) => setInvite(e.target.value)} className="flex-1" />
                <Button type="submit" size="sm">Invite</Button>
              </form>
              <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                <li className="flex justify-between"><span>You</span><span className="text-fg-muted">Owner</span></li>
                {shared.map((s) => <li key={s} className="flex justify-between gap-2"><span className="truncate">{s}</span><span className="text-fg-muted">Can edit</span></li>)}
              </ul>
              <Button size="sm" variant="paper" onClick={() => { navigator.clipboard?.writeText(`${location.origin}/demo/pages#${page.id}`); toast.success("Link copied"); }}>🔗 Copy link</Button>
            </PopoverContent>
          </Popover>
        </header>

        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1 overflow-y-auto">
            <article aria-labelledby="page-title" className="mx-auto flex max-w-3xl flex-col gap-4 px-6 pb-32 pt-10 sm:px-12">
              <Popover>
                <PopoverTrigger asChild>
                  <button type="button" aria-label={`Page icon ${page.icon}. Change`} className="self-start rounded-[12px] text-5xl leading-none outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">{page.icon}</button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-64">
                  <div role="group" aria-label="Pick an icon" className="grid grid-cols-5 gap-1">
                    {ICONS.map((ic) => <button key={ic} type="button" aria-label={ic} onClick={() => edit({ icon: ic })} className="grid size-10 place-items-center rounded-[8px] text-2xl outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">{ic}</button>)}
                  </div>
                </PopoverContent>
              </Popover>
              <h1 className="m-0">
                <label htmlFor="page-title" className="sr-only">Page title</label>
                <input
                  id="page-title"
                  value={page.title}
                  placeholder="Untitled"
                  onChange={(e) => edit({ title: e.target.value })}
                  className="w-full bg-transparent font-display text-4xl font-extrabold tracking-[-0.03em] outline-none placeholder:text-fg-muted/50 sm:text-5xl"
                />
              </h1>
              <BlockEditor key={page.id} label={`${page.title || "Untitled"} content`} value={page.blocks} onValueChange={(blocks) => edit({ blocks })} />
              <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
                <Button size="sm" variant="ghost" onClick={() => addPage(page.id)}>+ Add a sub-page</Button>
                {pages.filter((p) => p.parent === page.id).map((p) => (
                  <Button key={p.id} size="sm" variant="paper" onClick={() => setCurrent(p.id)}>{p.icon} {p.title || "Untitled"}</Button>
                ))}
              </div>
            </article>
          </div>
          {commentsOpen && wide ? <aside aria-label="Comments" className="w-80 shrink-0 border-s border-line bg-surface">{comments}</aside> : null}
        </div>
      </main>

      {!wide ? (
        <Drawer open={commentsOpen} onOpenChange={setCommentsOpen}>
          <DrawerContent side="right" className="w-full max-w-sm p-0">
            <DrawerHeader className="sr-only"><DrawerTitle>Comments</DrawerTitle></DrawerHeader>
            {comments}
          </DrawerContent>
        </Drawer>
      ) : null}
    </div>
  );
};

const PagesPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Workspace /></ClientOnly>;

export default PagesPage;
