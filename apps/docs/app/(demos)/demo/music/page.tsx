"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, ClientOnly, Drawer, DrawerContent, DrawerHeader, DrawerTitle, Skeleton, Slider, TrackList, formatDuration, toast, type Track } from "@yaykit/ui";
import { covers, playlists } from "./_lib/library";

type T = Track & { cover?: string };
const Art = ({ c, size = "size-10", text = "text-lg" }: { c?: string; size?: string; text?: string }) => {
  const a = covers[c ?? "a"]!;
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-[8px] ${size} ${text}`} style={{ background: a.bg }}>{a.e}</span>;
};
const speeds = [1, 1.25, 1.5, 2, 0.75];

const Player = () => {
  const [listId, setListId] = useState("morning");
  const [cur, setCur] = useState<{ list: string; id: string } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [vol, setVol] = useState(70);
  const [speed, setSpeed] = useState(1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);
  const [queueOpen, setQueueOpen] = useState(false);
  const [said, setSaid] = useState("");
  const tickRef = useRef<number | null>(null);

  const list = playlists.find((p) => p.id === listId)!;
  const curList = playlists.find((p) => p.id === cur?.list);
  const track = curList?.tracks.find((t) => t.id === cur?.id) as T | undefined;
  const isPod = curList?.kind === "podcast";
  const total = list.tracks.reduce((a, t) => a + t.duration, 0);

  const order = useMemo(() => {
    if (!curList) return [];
    const ids = curList.tracks.map((t) => t.id);
    if (!shuffle) return ids;
    return [...ids].sort((a, b) => ((a.charCodeAt(1) * 7) % 5) - ((b.charCodeAt(1) * 7) % 5));
  }, [curList, shuffle]);

  const go = (dir: 1 | -1) => {
    if (!cur || !curList) return;
    if (dir === -1 && pos > 3) return setPos(0);
    const i = order.indexOf(cur.id);
    let n = i + dir;
    if (n >= order.length) { if (!repeat) { setPlaying(false); setPos(0); return; } n = 0; }
    if (n < 0) n = 0;
    const next = curList.tracks.find((t) => t.id === order[n])!;
    setCur({ list: curList.id, id: next.id });
    setPos(0);
    setSaid(`Playing ${next.title} by ${next.artist}`);
  };

  useEffect(() => {
    if (!playing || !track) return;
    tickRef.current = window.setInterval(() => setPos((p) => p + 0.5 * (isPod ? speed : 1)), 500);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [playing, track, speed, isPod]);
  useEffect(() => {
    if (track && pos >= track.duration) go(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos]);

  const play = (id: string) => {
    if (cur?.list === listId && cur.id === id) { setPlaying((p) => !p); return; }
    const t = list.tracks.find((x) => x.id === id)!;
    setCur({ list: listId, id });
    setPos(0);
    setPlaying(true);
    setSaid(`Playing ${t.title} by ${t.artist}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [role=slider], button, [contenteditable=true]")) return;
      if (e.key === " " && track) { e.preventDefault(); setPlaying((p) => !p); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [track]);

  const upNext = cur && curList ? order.slice(order.indexOf(cur.id) + 1).map((id) => curList.tracks.find((t) => t.id === id)!) : [];
  const isLiked = track ? liked.includes(track.id) : false;
  const ctrl = "grid size-10 place-items-center rounded-full text-lg outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus aria-pressed:text-primary";

  return (
    <div className="grid min-h-dvh grid-rows-[1fr_auto]">
      <div className="grid min-h-0 md:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Your library" className="flex gap-2 overflow-x-auto border-b border-line p-3 md:flex-col md:overflow-visible md:border-b-0 md:border-e">
          <p className="m-0 hidden px-2 pb-2 font-display text-xl font-extrabold md:block">hum<span className="text-primary">.</span></p>
          {playlists.map((p) => (
            <button key={p.id} type="button" aria-current={listId === p.id ? "page" : undefined} onClick={() => setListId(p.id)} className="flex shrink-0 items-center gap-3 rounded-[12px] p-2 text-start outline-none hover:bg-sunken aria-[current=page]:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">
              <span aria-hidden="true" className="grid size-11 place-items-center rounded-[10px] text-xl" style={{ background: `linear-gradient(135deg, ${p.cover[0]}, ${p.cover[1]})` }}>{p.cover[2]}</span>
              <span className="flex flex-col text-sm"><strong>{p.name}</strong><span className="text-fg-muted">{p.kind === "podcast" ? "Podcast" : "Playlist"} · {p.by}</span></span>
              {cur?.list === p.id && playing ? <span className="ms-auto text-primary" aria-hidden="true">♪</span> : null}
            </button>
          ))}
        </nav>

        <main className="min-w-0 overflow-y-auto pb-6">
          <header className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end" style={{ background: `linear-gradient(180deg, ${list.cover[0]}66, transparent)` }}>
            <span aria-hidden="true" className="grid size-36 shrink-0 place-items-center rounded-[18px] text-6xl shadow-lg" style={{ background: `linear-gradient(135deg, ${list.cover[0]}, ${list.cover[1]})` }}>{list.cover[2]}</span>
            <div className="flex flex-col gap-1">
              <p className="m-0 text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">{list.kind === "podcast" ? "Podcast" : "Playlist"}</p>
              <h1 className="m-0 font-display text-4xl font-extrabold">{list.name}</h1>
              <p className="m-0 text-fg-muted">{list.blurb}</p>
              <p className="m-0 text-sm">{list.by} · {list.tracks.length} {list.kind === "podcast" ? "episodes" : "songs"} · {Math.round(total / 60)} min</p>
            </div>
          </header>
          <div className="flex items-center gap-2 px-5 py-3">
            <Button size="lg" onClick={() => (cur?.list === listId ? setPlaying((p) => !p) : play(list.tracks[0]!.id))}>{cur?.list === listId && playing ? "⏸ Pause" : "▶ Play"}</Button>
            {list.kind === "playlist" ? <button type="button" aria-pressed={shuffle} onClick={() => setShuffle((s) => !s)} className={ctrl}><span aria-hidden="true">🔀</span><span className="sr-only">Shuffle</span></button> : null}
          </div>
          <TrackList className="px-3" label={`${list.name} ${list.kind === "podcast" ? "episodes" : "songs"}`} tracks={list.tracks.map((t) => ({ ...t, art: <Art c={(t as T).cover} /> }))} current={cur?.list === listId ? cur.id : null} playing={playing} onPlay={play} />
        </main>
      </div>

      <section aria-label="Now playing" className="sticky bottom-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t border-line bg-surface/95 px-4 py-2.5 backdrop-blur md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_minmax(0,14rem)]">
        <div className="flex min-w-0 items-center gap-3">
          {track ? <Art c={track.cover} size="size-12" text="text-2xl" /> : <span className="size-12 rounded-[8px] bg-sunken" />}
          <div className="flex min-w-0 flex-col text-sm">
            <strong className="truncate">{track?.title ?? "Nothing playing"}</strong>
            <span className="truncate text-fg-muted">{track?.artist ?? "Pick a song"}</span>
          </div>
          {track ? (
            <button type="button" aria-pressed={isLiked} onClick={() => { setLiked((l) => (isLiked ? l.filter((x) => x !== track.id) : [...l, track.id])); toast(isLiked ? "Removed from Liked" : "Added to Liked"); }} className={ctrl}>
              <span aria-hidden="true">{isLiked ? "♥" : "♡"}</span><span className="sr-only">Like {track.title}</span>
            </button>
          ) : null}
        </div>

        <div className="col-span-2 row-start-2 flex flex-col items-center gap-1 md:col-span-1 md:row-start-1">
          <div className="flex items-center gap-1">
            {isPod ? (
              <button type="button" disabled={!track} onClick={() => setPos((p) => Math.max(0, p - 15))} className={ctrl}><span aria-hidden="true" className="text-sm font-bold">−15</span><span className="sr-only">Back 15 seconds</span></button>
            ) : (
              <button type="button" aria-pressed={shuffle} onClick={() => setShuffle((s) => !s)} className={`${ctrl} max-md:hidden`}><span aria-hidden="true">🔀</span><span className="sr-only">Shuffle</span></button>
            )}
            <button type="button" disabled={!track} onClick={() => go(-1)} className={ctrl}><span aria-hidden="true">⏮</span><span className="sr-only">Previous</span></button>
            <button type="button" disabled={!track} onClick={() => setPlaying((p) => !p)} className="grid size-12 place-items-center rounded-full bg-fg text-xl text-canvas outline-none disabled:opacity-40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
              <span aria-hidden="true">{playing ? "⏸" : "▶"}</span><span className="sr-only">{playing ? "Pause" : "Play"}</span>
            </button>
            <button type="button" disabled={!track} onClick={() => go(1)} className={ctrl}><span aria-hidden="true">⏭</span><span className="sr-only">Next</span></button>
            {isPod ? (
              <button type="button" disabled={!track} onClick={() => setPos((p) => Math.min(track!.duration - 1, p + 30))} className={ctrl}><span aria-hidden="true" className="text-sm font-bold">+30</span><span className="sr-only">Forward 30 seconds</span></button>
            ) : (
              <button type="button" aria-pressed={repeat} onClick={() => setRepeat((r) => !r)} className={`${ctrl} max-md:hidden`}><span aria-hidden="true">🔁</span><span className="sr-only">Repeat</span></button>
            )}
          </div>
          <div className="flex w-full max-w-xl items-center gap-2 text-xs tabular-nums text-fg-muted">
            <span className="w-12 text-end">{formatDuration(pos)}</span>
            <Slider className="flex-1" aria-label="Seek" disabled={!track} min={0} max={track?.duration ?? 1} step={1} value={[Math.min(pos, track?.duration ?? 0)]} onValueChange={(v) => setPos(v[0]!)} getValueText={(v) => `${formatDuration(v)} of ${formatDuration(track?.duration ?? 0)}`} />
            <span className="w-12">{track ? formatDuration(track.duration) : "0:00"}</span>
          </div>
        </div>

        <div className="col-start-2 row-start-1 flex items-center justify-end gap-1 md:col-start-3">
          {isPod ? (
            <button type="button" onClick={() => setSpeed((s) => speeds[(speeds.indexOf(s) + 1) % speeds.length]!)} className="rounded-pill border-2 border-line px-2.5 py-1 text-xs font-bold outline-none focus-visible:outline-2 focus-visible:outline-focus">
              {speed}×<span className="sr-only"> speed, change</span>
            </button>
          ) : null}
          <button type="button" onClick={() => setQueueOpen(true)} className={ctrl}><span aria-hidden="true">☰</span><span className="sr-only">Queue</span></button>
          <div className="hidden w-28 items-center gap-2 md:flex">
            <span aria-hidden="true" className="text-sm">{vol === 0 ? "🔇" : "🔊"}</span>
            <Slider aria-label="Volume" min={0} max={100} value={[vol]} onValueChange={(v) => setVol(v[0]!)} getValueText={(v) => `${v}%`} />
          </div>
        </div>
      </section>

      <p role="status" className="sr-only">{said}</p>

      <Drawer open={queueOpen} onOpenChange={setQueueOpen}>
        <DrawerContent side="right">
          <DrawerHeader><DrawerTitle>Queue</DrawerTitle></DrawerHeader>
          <div className="flex flex-col gap-4 p-4 pt-0">
            {track ? (
              <section aria-labelledby="q-now" className="flex flex-col gap-2">
                <h3 id="q-now" className="m-0 text-sm font-bold text-fg-muted">Now playing</h3>
                <p className="m-0 flex items-center gap-3"><Art c={track.cover} /><span className="flex flex-col text-sm"><strong className="text-primary">{track.title}</strong><span className="text-fg-muted">{track.artist}</span></span></p>
              </section>
            ) : <p className="m-0 text-fg-muted">Nothing playing yet.</p>}
            {upNext.length ? (
              <section aria-labelledby="q-next" className="flex flex-col gap-2">
                <h3 id="q-next" className="m-0 text-sm font-bold text-fg-muted">Next from {curList?.name}</h3>
                <TrackList label="Up next" tracks={upNext.map((t) => ({ ...t, art: <Art c={(t as T).cover} /> }))} onPlay={(id) => { setCur({ list: curList!.id, id }); setPos(0); setPlaying(true); }} />
              </section>
            ) : null}
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

const MusicPage = () => <ClientOnly fallback={<Skeleton className="m-4 h-[80dvh] rounded-card" />}><Player /></ClientOnly>;

export default MusicPage;
