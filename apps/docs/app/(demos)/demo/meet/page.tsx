"use client";

import { useEffect, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Button,
  CallControls,
  ClientOnly,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Input,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  VideoTile,
  type CallControl,
} from "@yaykit/ui";
import { chatSeed, meetingTitle, participants, script } from "./_lib/call";

/** A stand-in for a video feed — swap for a <video> from your WebRTC SDK. */
function FakeFeed({ colors }: { colors: [string, string] }) {
  return (
    <div className="grid place-items-center" style={{ background: `radial-gradient(circle at 50% 35%, ${colors[1]}, ${colors[0]})` }}>
      <span aria-hidden="true" className="text-[clamp(2.5rem,8vw,5rem)] opacity-90">🙂</span>
    </div>
  );
}

const byId = (id: string) => participants.find((p) => p.id === id)!;

function Meet() {
  const [state, setState] = useState<Partial<Record<CallControl, boolean>>>({ mic: true, camera: true, captions: true });
  const [line, setLine] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [left, setLeft] = useState(false);
  const [chat, setChat] = useState(chatSeed.map((c) => ({ ...c, at: new Date(Date.now() + c.at * 60_000) })));
  const [unread, setUnread] = useState(0);
  const [draft, setDraft] = useState("");
  const [panelTab, setPanelTab] = useState("people");
  const [wide, setWide] = useState(true);

  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (left) return;
    const a = setInterval(() => setSeconds((s) => s + 1), 1000);
    const b = setInterval(() => setLine((l) => (l + 1) % script.length), 3400);
    const c = setTimeout(() => {
      setChat((x) => [...x, { id: `c${Date.now()}`, who: "sam", text: "Notes are in Pages → Meeting notes 📝", at: new Date() }]);
      setUnread((u) => u + 1);
    }, 12_000);
    return () => { clearInterval(a); clearInterval(b); clearTimeout(c); };
  }, [left]);

  const panelOpen = !!state.people || !!state.chat;
  const toggle = (c: CallControl) => {
    setState((s) => {
      const next = { ...s, [c]: !s[c] };
      if (c === "chat" && next.chat) { next.people = false; setPanelTab("chat"); setUnread(0); }
      if (c === "people" && next.people) { next.chat = false; setPanelTab("people"); }
      return next;
    });
  };

  const speaking = script[line]!.who;
  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const people = participants.map((p) =>
    p.id === "me" ? { ...p, muted: !state.mic, camera: !!state.camera, hand: !!state.hand } : { ...p, hand: p.id === "nare" },
  );
  const tile = (p: (typeof people)[number], className?: string) => (
    <VideoTile
      key={p.id}
      name={p.name}
      initials={p.initials}
      tone={p.tone}
      muted={p.muted}
      cameraOff={!p.camera}
      speaking={!p.muted && p.id === speaking}
      handRaised={p.hand}
      you={p.id === "me"}
      className={className}
    >
      <FakeFeed colors={p.colors} />
    </VideoTile>
  );

  if (left) {
    return (
      <main className="grid h-dvh place-items-center p-6">
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <span aria-hidden="true" className="text-5xl">👋</span>
          <h1 className="m-0 font-display text-3xl font-extrabold">You left the call</h1>
          <p className="m-0 text-fg-muted">{meetingTitle} · {time}</p>
          <div className="flex gap-2">
            <Button onClick={() => { setLeft(false); setSeconds(0); }}>Rejoin</Button>
            <Button variant="paper" asChild><a href="/templates/meet">Back to the template</a></Button>
          </div>
        </div>
      </main>
    );
  }

  const panel = (
    <Tabs value={panelTab} onValueChange={(v) => { setPanelTab(v); setState((s) => ({ ...s, people: v === "people", chat: v === "chat" })); if (v === "chat") setUnread(0); }} className="flex h-full min-h-0 flex-col p-4">
      <TabsList aria-label="Panel" className="self-start">
        <TabsTrigger value="people">People ({people.length})</TabsTrigger>
        <TabsTrigger value="chat">Chat</TabsTrigger>
      </TabsList>
      <TabsContent value="people" className="min-h-0 flex-1 overflow-y-auto pt-4">
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 text-sm">
              <Avatar size="sm" aria-hidden="true"><AvatarFallback tone={p.tone}>{p.initials}</AvatarFallback></Avatar>
              <span className="min-w-0 flex-1 truncate">{p.name}{p.id === "me" ? " (you)" : ""}</span>
              {p.hand ? <span role="img" aria-label="hand raised">✋</span> : null}
              <span role="img" aria-label={p.muted ? "muted" : "mic on"}>{p.muted ? "🔇" : "🎙️"}</span>
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="chat" className="flex min-h-0 flex-1 flex-col gap-3 pt-4">
        <ol aria-label="Call chat" className="m-0 flex min-h-0 flex-1 list-none flex-col gap-3 overflow-y-auto p-0">
          {chat.map((m) => (
            <li key={m.id} className="text-sm">
              <span className="font-semibold">{byId(m.who).name.split(" ")[0]}{m.who === "me" ? " (you)" : ""}</span>{" "}
              <span className="text-xs text-fg-muted">{new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(m.at)}</span>
              <p className="m-0 break-words">{m.text}</p>
            </li>
          ))}
        </ol>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; setChat((x) => [...x, { id: `m${Date.now()}`, who: "me", text: draft.trim(), at: new Date() }]); setDraft(""); }}>
          <Input aria-label="Send a message to everyone" placeholder="Message everyone" value={draft} onChange={(e) => setDraft(e.target.value)} className="flex-1" />
          <Button type="submit" size="sm" disabled={!draft.trim()}>Send</Button>
        </form>
      </TabsContent>
    </Tabs>
  );

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 px-4 py-3">
        <h1 className="m-0 min-w-0 flex-1 truncate font-display text-lg font-extrabold">{meetingTitle}</h1>
        <span className="flex items-center gap-1.5 rounded-pill bg-sunken px-2.5 py-1 font-mono text-sm tabular-nums">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-danger motion-reduce:animate-none" />
          <span className="sr-only">Call time </span>{time}
        </span>
      </header>

      <div className="flex min-h-0 flex-1 gap-4 px-4">
        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          {state.screen ? (
            <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
              <VideoTile name="Ani Martirosyan" initials="AM" label="Your screen" className="min-h-0 flex-1 lg:aspect-auto">
                <div className="flex flex-col gap-3 bg-surface p-6 text-fg">
                  <span className="font-display text-2xl font-extrabold">Launch banner — v3</span>
                  <span className="h-24 rounded-[14px] bg-gradient-to-r from-primary to-accent" />
                  <span className="flex gap-2"><span className="h-3 w-1/2 rounded-pill bg-sunken" /><span className="h-3 w-1/4 rounded-pill bg-sunken" /></span>
                </div>
              </VideoTile>
              <div className="flex shrink-0 gap-3 overflow-x-auto lg:w-56 lg:flex-col lg:overflow-y-auto">
                {people.map((p) => tile(p, "w-48 shrink-0 lg:w-full"))}
              </div>
            </div>
          ) : (
            <div className="grid min-h-0 flex-1 content-center grid-cols-2 gap-3 overflow-y-auto lg:grid-cols-3">
              {people.map((p) => tile(p))}
            </div>
          )}
          <p aria-live="polite" className={`m-0 min-h-12 rounded-[14px] bg-[#1d1f1e] px-4 py-2 text-center text-white ${state.captions ? "" : "invisible"}`}>
            {state.captions ? <><span className="font-semibold text-[#c6f432]">{byId(speaking).name.split(" ")[0]}:</span> {script[line]!.text}</> : null}
          </p>
        </main>
        {panelOpen && wide ? <aside aria-label={panelTab === "chat" ? "Chat" : "People"} className="w-80 shrink-0 overflow-hidden rounded-card border-2 border-line bg-surface">{panel}</aside> : null}
      </div>

      <footer className="p-4">
        <CallControls state={state} onToggle={toggle} onLeave={() => setLeft(true)} unread={unread} />
      </footer>

      {!wide ? (
        <Drawer open={panelOpen} onOpenChange={(o) => !o && setState((s) => ({ ...s, chat: false, people: false }))}>
          <DrawerContent side="right" className="w-full max-w-sm p-0">
            <DrawerHeader className="sr-only"><DrawerTitle>{panelTab === "chat" ? "Chat" : "People"}</DrawerTitle></DrawerHeader>
            {panel}
          </DrawerContent>
        </Drawer>
      ) : null}
    </div>
  );
}

export default function MeetPage() {
  return <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Meet /></ClientOnly>;
}
