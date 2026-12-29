"use client";

import { useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  Button,
  ClientOnly,
  NativeSelect,
  Skeleton,
  Whiteboard,
  toast,
  type WbCursor,
  type WbItem,
} from "@yaykit/ui";
import { KEY, boards, paths } from "./_lib/boards";

const Sketchpad = () => {
  const [boardKey, setBoardKey] = useState("retro");
  const [items, setItems] = useState<WbItem[]>(boards.retro!.items);
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw) as { board: string; items: WbItem[] };
        setBoardKey(v.board);
        setItems(v.items);
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ board: boardKey, items }));
    } catch {}
  }, [items, boardKey, loaded]);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => s + 1), 1800);
    return () => clearInterval(t);
  }, []);

  const cursors: WbCursor[] = [
    { id: "sam", name: "Sam", color: "#1f6f6c", x: paths.sam![step % paths.sam!.length]![0], y: paths.sam![step % paths.sam!.length]![1] },
    { id: "mia", name: "Mia", color: "#7b2d3b", x: paths.mia![(step + 2) % paths.mia!.length]![0], y: paths.mia![(step + 2) % paths.mia!.length]![1] },
  ];

  const load = (key: string) => {
    setBoardKey(key);
    setItems(boards[key]!.items);
    setPending(null);
    toast.success(`${boards[key]!.name} ready`);
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5">
        <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-accent text-on-accent">✎</span>
          <span className="sr-only sm:not-sr-only">Sketchpad</span>
        </p>
        <span aria-hidden="true" className="hidden text-fg-muted sm:inline">/</span>
        <span className="flex-1 sm:hidden" />
        <h1 className="m-0 hidden min-w-0 flex-1 truncate text-base font-semibold sm:block">{boards[boardKey]?.name ?? "Board"}</h1>
        <label className="sr-only" htmlFor="start-from">Start from</label>
        <NativeSelect id="start-from" value="" onChange={(e) => e.target.value && setPending(e.target.value)} className="w-36 sm:w-40">
          <option value="">Start from…</option>
          {Object.entries(boards).map(([k, b]) => <option key={k} value={k}>{b.name}</option>)}
        </NativeSelect>
        <AvatarGroup aria-label="On this board: you, Sam and Mia" size="sm" className="hidden sm:flex">
          <Avatar size="sm"><AvatarFallback tone="tomato">GM</AvatarFallback></Avatar>
          <Avatar size="sm"><AvatarFallback tone="mint">SL</AvatarFallback></Avatar>
          <Avatar size="sm"><AvatarFallback tone="berry">MC</AvatarFallback></Avatar>
        </AvatarGroup>
        <Button size="sm" onClick={() => { navigator.clipboard?.writeText(location.href); toast.success("Link copied — anyone with it can edit"); }}>Share</Button>
      </header>

      <main className="min-h-0 flex-1 p-2 sm:p-3">
        <Whiteboard className="h-full" label={`${boards[boardKey]?.name ?? "Board"} whiteboard`} items={items} onItemsChange={setItems} cursors={cursors} />
      </main>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Replace this board?</AlertDialogTitle>
          <AlertDialogDescription>
            Starting from “{pending ? boards[pending]!.name : ""}” replaces everything on the current board.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my board</AlertDialogCancel>
            <AlertDialogAction onClick={() => pending && load(pending)}>Replace</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const WhiteboardPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Sketchpad /></ClientOnly>;

export default WhiteboardPage;
