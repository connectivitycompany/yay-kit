"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, BottomNavigation, Button, ClientOnly, Input, PostCard, Skeleton, StoryRing, StoryViewer, toast } from "@yaykit/ui";
import { me, posts, profileGrid, stories as seedStories } from "./_lib/data";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const App = () => {
  const [tab, setTab] = useState("home");
  const [stories, setStories] = useState(seedStories);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col pb-24">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b-2 border-dashed border-line bg-canvas/95 px-4 py-3 backdrop-blur">
        <h1 className="m-0 flex-1 font-display text-2xl font-extrabold tracking-[-0.03em]">Pop<span className="text-primary">.</span></h1>
        <Button variant="ghost" size="sm" onClick={() => toast("Messages are coming soon in this demo")} aria-label="Messages, 2 unread">
          {icon("M4 5h16v11H9l-5 4z")} <span aria-hidden="true" className="rounded-pill bg-primary px-1.5 text-xs text-on-primary">2</span>
        </Button>
      </header>

      {tab === "home" ? (
        <main className="flex flex-col gap-5 px-3 pt-3">
          <StoryRing stories={stories} onOpenStory={setOpen} />
          <h2 className="sr-only">Feed</h2>
          {posts.map((p) => (
            <PostCard key={p.id} post={p} onComment={() => toast("Comments open here")} onShare={() => toast.success("Link copied")} />
          ))}
          <p className="m-0 py-6 text-center text-sm text-fg-muted">You're all caught up ✨</p>
        </main>
      ) : tab === "explore" ? (
        <main className="flex flex-col gap-4 px-3 pt-4">
          <h2 className="sr-only">Explore</h2>
          <Input type="search" aria-label="Search people and stickers" placeholder="Search people and stickers" />
          <ul aria-label="Popular" className="m-0 grid list-none grid-cols-3 gap-1 p-0">
            {[...profileGrid, ...profileGrid].map((c, i) => <li key={i} className="aspect-square overflow-hidden rounded-[8px]">{c}</li>)}
          </ul>
        </main>
      ) : (
        <main className="flex flex-col gap-5 px-4 pt-6">
          <div className="flex items-center gap-4">
            <Avatar size="lg"><AvatarFallback tone={me.tone}>{me.initials}</AvatarFallback></Avatar>
            <div className="min-w-0">
              <h2 className="m-0 truncate font-display text-xl font-extrabold">{me.name}</h2>
              <p className="m-0 text-sm text-fg-muted">@{me.handle} · sticker maker in Yerevan</p>
            </div>
          </div>
          <dl className="m-0 grid grid-cols-3 rounded-card border-2 border-line bg-surface py-3 text-center">
            {[["Posts", "128"], ["Followers", "4.2K"], ["Following", "310"]].map(([k, v]) => (
              <div key={k}><dd className="m-0 font-display text-lg font-extrabold">{v}</dd><dt className="text-xs text-fg-muted">{k}</dt></div>
            ))}
          </dl>
          <Button variant="paper" onClick={() => toast("Profile editing goes here")}>Edit profile</Button>
          <ul aria-label="Your posts" className="m-0 grid list-none grid-cols-3 gap-1 p-0">
            {profileGrid.map((c, i) => <li key={i} className="aspect-square overflow-hidden rounded-[8px]">{c}</li>)}
          </ul>
        </main>
      )}

      <BottomNavigation
        aria-label="Main"
        fixed
        value={tab}
        onValueChange={setTab}
        items={[
          { value: "home", label: "Home", icon: icon("M4 11l8-7 8 7v9h-5v-6H9v6H4z") },
          { value: "explore", label: "Explore", icon: icon("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4") },
          { value: "profile", label: "Profile", icon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0") },
        ]}
      />

      <StoryViewer
        stories={stories}
        openIndex={open}
        onOpenIndexChange={setOpen}
        onSeen={(id) => setStories((all) => all.map((s) => (s.id === id ? { ...s, seen: true } : s)))}
        onReply={(_, text) => toast.success(`Reply sent: “${text}”`)}
      />
    </div>
  );
};

/** Times like “2 hours ago” come from the reader's clock, so the app renders in the browser. */
const SocialPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-lg rounded-card" />}><App /></ClientOnly>;

export default SocialPage;
