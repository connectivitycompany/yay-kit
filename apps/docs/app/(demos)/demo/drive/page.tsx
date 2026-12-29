"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  ClientOnly,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  Progress,
  Skeleton,
  Timestamp,
  UploadQueue,
  fileIcon,
  formatBytes,
  toast,
  type Upload,
} from "@yaykit/ui";
import { QUOTA, seed, type Item } from "./_lib/files";

type Place = "mine" | "shared" | "recent" | "starred" | "trash";
const PLACES: { id: Place; name: string; icon: string }[] = [
  { id: "mine", name: "My files", icon: "🗂️" },
  { id: "shared", name: "Shared with me", icon: "👥" },
  { id: "recent", name: "Recent", icon: "🕘" },
  { id: "starred", name: "Starred", icon: "⭐" },
  { id: "trash", name: "Trash", icon: "🗑️" },
];
const LIMIT = 25 * 1024 * 1024;

const Shelf = () => {
  const [items, setItems] = useState<Item[]>(seed);
  const [place, setPlace] = useState<Place>("mine");
  const [folder, setFolder] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState("");
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [dragging, setDragging] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // pretend network: move uploads along, then add the file
  useEffect(() => {
    if (!uploads.some((u) => u.status === "uploading")) return;
    const t = setInterval(() => {
      setUploads((us) =>
        us.map((u) => {
          if (u.status !== "uploading") return u;
          const progress = Math.min(100, u.progress + 8 + Math.random() * 18);
          return progress >= 100 ? { ...u, progress: 100, status: "done" } : { ...u, progress };
        }),
      );
    }, 400);
    return () => clearInterval(t);
  }, [uploads]);

  // each finished upload becomes a file once (in the folder that was open)
  const added = useRef(new Set<string>());
  useEffect(() => {
    const fresh = uploads.filter((u) => u.status === "done" && !added.current.has(u.id));
    if (!fresh.length) return;
    fresh.forEach((u) => added.current.add(u.id));
    setItems((it) => [...it, ...fresh.map((u): Item => ({ id: `up-${u.id}`, parent: folder, kind: "file", name: u.name, size: u.size, modified: new Date().toISOString(), owner: "You" }))]);
  }, [uploads, folder]);

  const addFiles = (files: FileList | File[]) => {
    const next: Upload[] = [...files].map((f, i) => ({
      id: `${Date.now()}${i}`,
      name: f.name,
      size: f.size,
      progress: 0,
      status: f.size > LIMIT ? "error" : "uploading",
      error: f.size > LIMIT ? `${f.name} is ${formatBytes(f.size)} — the limit is 25 MB.` : undefined,
    }));
    setUploads((u) => [...u, ...next]);
  };

  const list = useMemo(() => {
    let xs = items.filter((i) => (place === "trash" ? i.trashed : !i.trashed));
    if (q) return xs.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
    if (place === "mine") xs = xs.filter((i) => i.parent === folder);
    if (place === "shared") xs = xs.filter((i) => i.owner !== "You" && !i.parent);
    if (place === "recent") xs = xs.filter((i) => i.kind === "file").sort((a, b) => +new Date(b.modified) - +new Date(a.modified)).slice(0, 8);
    if (place === "starred") xs = xs.filter((i) => i.starred);
    return place === "recent" ? xs : xs.sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "folder" ? -1 : 1));
  }, [items, place, folder, q]);

  const crumbs: Item[] = [];
  for (let f = items.find((i) => i.id === folder); f; f = items.find((i) => i.id === f!.parent)) crumbs.unshift(f);
  const sel = items.find((i) => i.id === selected) ?? null;
  const used = items.filter((i) => !i.trashed).reduce((a, i) => a + (i.size ?? 0), 0) + 6.2 * 1024 ** 3;
  const patch = (id: string, p: Partial<Item>) => setItems((it) => it.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const open = (i: Item) => {
    if (i.kind === "folder") { setPlace("mine"); setFolder(i.id); setSelected(null); setQ(""); }
    else toast(`Opens a preview of ${i.name}`);
  };

  const menu = (i: Item) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" aria-label={`More for ${i.name}`} className="grid size-8 place-items-center rounded-full outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">⋯</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {i.trashed ? (
          <>
            <DropdownMenuItem onSelect={() => { patch(i.id, { trashed: false }); toast.success("Restored"); }}>Restore</DropdownMenuItem>
            <DropdownMenuItem tone="danger" onSelect={() => { setItems((it) => it.filter((x) => x.id !== i.id)); toast.success("Deleted forever"); }}>Delete forever</DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem onSelect={() => open(i)}>Open</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setRenaming(i.id)}>Rename</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => patch(i.id, { starred: !i.starred })}>{i.starred ? "Remove star" : "Star"}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => { navigator.clipboard?.writeText(`${location.origin}/demo/drive#${i.id}`); toast.success("Link copied"); }}>Copy link</DropdownMenuItem>
            {i.kind === "file" ? <DropdownMenuItem onSelect={() => toast("Download starts here")}>Download</DropdownMenuItem> : null}
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={() => { patch(i.id, { trashed: true }); if (selected === i.id) setSelected(null); toast("Moved to trash", { action: { label: "Undo", onClick: () => patch(i.id, { trashed: false }) } }); }}>Move to trash</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const name = (i: Item) =>
    renaming === i.id ? (
      <input
        autoFocus
        aria-label={`New name for ${i.name}`}
        defaultValue={i.name}
        onBlur={(e) => { patch(i.id, { name: e.target.value.trim() || i.name }); setRenaming(null); }}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setRenaming(null); }}
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-[6px] border-2 border-fg bg-surface px-1 text-sm"
      />
    ) : (
      <span className="block truncate text-sm font-semibold">{i.name}</span>
    );

  const thumb = (i: Item, big = false) =>
    i.preview ? (
      <span aria-hidden="true" className={`grid w-full place-items-center rounded-[10px] ${big ? "aspect-video text-4xl" : "aspect-[4/3] text-3xl"}`} style={{ background: `linear-gradient(135deg, ${i.preview[0]}, ${i.preview[1]})` }}>🖼️</span>
    ) : (
      <span aria-hidden="true" className={`grid w-full place-items-center rounded-[10px] bg-sunken ${big ? "aspect-video text-5xl" : "aspect-[4/3] text-4xl"}`}>{i.kind === "folder" ? "📁" : fileIcon(i.name)}</span>
    );

  return (
    <div className="flex h-dvh">
      <aside className="hidden w-60 shrink-0 flex-col gap-4 border-e border-line bg-surface p-4 md:flex">
        <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-primary text-on-primary">S</span>Shelf</p>
        <Button onClick={() => fileInput.current?.click()}>⬆ Upload</Button>
        <nav aria-label="Places">
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {PLACES.map((p) => (
              <li key={p.id}>
                <button type="button" aria-current={place === p.id && !q ? "page" : undefined} onClick={() => { setPlace(p.id); setFolder(null); setSelected(null); setQ(""); }} className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-start text-sm outline-none hover:bg-sunken aria-[current=page]:bg-sunken aria-[current=page]:font-semibold focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                  <span aria-hidden="true">{p.icon}</span>{p.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto flex flex-col gap-1.5 text-sm">
          <Progress value={(used / QUOTA) * 100} aria-label="Storage used" aria-valuetext={`${formatBytes(used)} of 15 GB`} />
          <span className="text-fg-muted">{formatBytes(used)} of 15 GB used</span>
        </div>
      </aside>

      <main
        className={`relative flex min-w-0 flex-1 flex-col ${dragging ? "outline-3 -outline-offset-8 outline-dashed outline-primary" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={(e) => { if (e.currentTarget === e.target) setDragging(false); }}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
      >
        <h1 className="sr-only">Shelf files</h1>
        <input ref={fileInput} type="file" multiple hidden onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = ""; }} />
        <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
            <ol className="m-0 flex list-none items-center gap-1 p-0 font-display text-lg font-extrabold">
              <li><button type="button" onClick={() => { setFolder(null); setSelected(null); }} className="rounded-[8px] px-1 outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors" aria-current={!folder ? "page" : undefined}>{q ? "Search" : PLACES.find((p) => p.id === place)!.name}</button></li>
              {crumbs.map((c, i) => (
                <li key={c.id} className="flex min-w-0 items-center gap-1">
                  <span aria-hidden="true" className="text-fg-muted">/</span>
                  <button type="button" aria-current={i === crumbs.length - 1 ? "page" : undefined} onClick={() => setFolder(c.id)} className="truncate rounded-[8px] px-1 outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">{c.name}</button>
                </li>
              ))}
            </ol>
          </nav>
          <Input type="search" aria-label="Search files" placeholder="Search files" value={q} onChange={(e) => setQ(e.target.value)} className="w-44 sm:w-60" />
          <div role="radiogroup" aria-label="View" className="flex rounded-pill bg-sunken p-1">
            {(["grid", "list"] as const).map((v) => (
              <button key={v} type="button" role="radio" aria-checked={view === v} aria-label={v === "grid" ? "Grid view" : "List view"} onClick={() => setView(v)} className="grid size-8 place-items-center rounded-pill outline-none aria-checked:bg-surface aria-checked:shadow-sticker focus-visible:outline-2 focus-visible:outline-focus">{v === "grid" ? "▦" : "☰"}</button>
            ))}
          </div>
          <Button size="sm" variant="paper" onClick={() => { const f: Item = { id: `nf${Date.now()}`, parent: folder, kind: "folder", name: "New folder", modified: new Date().toISOString(), owner: "You" }; setItems((it) => [...it, f]); setRenaming(f.id); setPlace("mine"); }}>+ Folder</Button>
          <Button size="sm" className="md:hidden" onClick={() => fileInput.current?.click()}>⬆</Button>
        </header>

        <div className="flex min-h-0 flex-1">
          <section aria-label="Files" className="min-w-0 flex-1 overflow-y-auto p-4">
            {list.length === 0 ? (
              <div className="grid h-full place-items-center text-center text-fg-muted">
                <div className="flex flex-col items-center gap-2">
                  <span aria-hidden="true" className="text-5xl">{place === "trash" ? "🗑️" : "📂"}</span>
                  <p className="m-0">{place === "trash" ? "Trash is empty." : q ? "No files match." : "Drop files here or press Upload."}</p>
                </div>
              </div>
            ) : view === "grid" ? (
              <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3 p-0">
                {list.map((i) => (
                  <li key={i.id} className={`group relative flex flex-col gap-2 rounded-card border-2 bg-surface p-2 ${selected === i.id ? "border-fg" : "border-line hover:border-fg/40"}`}>
                    <button type="button" aria-pressed={selected === i.id} onClick={() => setSelected(i.id)} onDoubleClick={() => open(i)} onKeyDown={(e) => { if (e.key === "Enter") open(i); }} className="flex flex-col gap-2 rounded-[10px] text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                      {thumb(i)}
                      <span className="sr-only">{i.kind === "folder" ? "Folder" : "File"}: </span>
                    </button>
                    <div className="flex items-start gap-1 px-1">
                      <div className="min-w-0 flex-1">
                        {name(i)}
                        <span className="block text-xs text-fg-muted">{i.kind === "folder" ? `${items.filter((x) => x.parent === i.id && !x.trashed).length} items` : formatBytes(i.size ?? 0)}{i.starred ? " · ⭐" : ""}</span>
                      </div>
                      {menu(i)}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">Files</caption>
                <thead><tr className="border-b-2 border-line text-start text-xs text-fg-muted"><th scope="col" className="py-2 text-start">Name</th><th scope="col" className="hidden py-2 text-start sm:table-cell">Owner</th><th scope="col" className="py-2 text-start">Changed</th><th scope="col" className="hidden py-2 text-end sm:table-cell">Size</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
                <tbody>
                  {list.map((i) => (
                    <tr key={i.id} className={`border-b border-line ${selected === i.id ? "bg-sunken" : ""}`}>
                      <th scope="row" className="py-2 text-start font-normal">
                        <button type="button" onClick={() => setSelected(i.id)} onDoubleClick={() => open(i)} onKeyDown={(e) => { if (e.key === "Enter") open(i); }} className="flex items-center gap-2 rounded-[6px] text-start outline-none focus-visible:outline-2 focus-visible:outline-focus">
                          <span aria-hidden="true">{i.kind === "folder" ? "📁" : fileIcon(i.name)}</span>
                          {renaming === i.id ? name(i) : <span className="font-semibold">{i.name}</span>}
                          {i.starred ? <span aria-label="starred">⭐</span> : null}
                        </button>
                      </th>
                      <td className="hidden py-2 text-fg-muted sm:table-cell">{i.owner}</td>
                      <td className="py-2 text-fg-muted"><Timestamp date={i.modified} /></td>
                      <td className="hidden py-2 text-end tabular-nums text-fg-muted sm:table-cell">{i.kind === "file" ? formatBytes(i.size ?? 0) : "—"}</td>
                      <td className="py-2 text-end">{menu(i)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {sel ? (
            <aside aria-label="Details" className="hidden w-72 shrink-0 flex-col gap-4 overflow-y-auto border-s border-line bg-surface p-4 lg:flex">
              <div className="flex items-center justify-between">
                <h2 className="m-0 truncate text-base font-bold">{sel.name}</h2>
                <button type="button" aria-label="Close details" onClick={() => setSelected(null)} className="grid size-8 place-items-center rounded-full outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">✕</button>
              </div>
              {thumb(sel, true)}
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-fg-muted">Type</dt><dd className="m-0">{sel.kind === "folder" ? "Folder" : sel.name.split(".").pop()?.toUpperCase()}</dd>
                {sel.size ? <><dt className="text-fg-muted">Size</dt><dd className="m-0">{formatBytes(sel.size)}</dd></> : null}
                <dt className="text-fg-muted">Owner</dt><dd className="m-0">{sel.owner}</dd>
                <dt className="text-fg-muted">Changed</dt><dd className="m-0"><Timestamp date={sel.modified} format="datetime" /></dd>
              </dl>
              <div className="flex flex-col gap-2">
                <h3 className="m-0 text-sm font-bold">Who has access</h3>
                <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
                  <li className="flex justify-between"><span>{sel.owner}</span><span className="text-fg-muted">Owner</span></li>
                  {(sel.shared ?? []).filter((s) => s !== sel.owner).map((s) => <li key={s} className="flex justify-between"><span>{s}</span><span className="text-fg-muted">Can edit</span></li>)}
                </ul>
                <Button size="sm" variant="paper" onClick={() => toast("The share dialog opens here")}>Share</Button>
              </div>
            </aside>
          ) : null}
        </div>

        {uploads.length ? (
          <div className="absolute bottom-4 end-4 z-10 w-[min(24rem,calc(100%-2rem))]">
            <UploadQueue
              className="shadow-sticker-lift"
              uploads={uploads}
              onCancel={(id) => setUploads((u) => u.filter((x) => x.id !== id))}
              onPauseToggle={(id) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, status: x.status === "paused" ? "uploading" : "paused" } : x)))}
              onRetry={(id) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, status: x.size > LIMIT ? "error" : "uploading", progress: 0 } : x)))}
              onClearDone={() => setUploads((u) => u.filter((x) => x.status !== "done"))}
            />
          </div>
        ) : null}
      </main>
    </div>
  );
};

const DrivePage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Shelf /></ClientOnly>;

export default DrivePage;
