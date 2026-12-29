"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button, Card, OnboardingChecklist, Tour } from "@yaykit/ui";

const Home = () => {
  const params = useSearchParams();
  const ws = params.get("ws") || "Lemon Studio";
  const [tour, setTour] = useState(false);
  const [done, setDone] = useState<string[]>(["account"]);
  useEffect(() => {
    if (params.get("tour")) setTour(true);
  }, [params]);

  return (
    <div className="flex min-h-dvh">
      <nav id="tour-nav" aria-label="Main" className="hidden w-56 shrink-0 flex-col gap-1 border-e border-line bg-surface p-4 md:flex">
        <p className="m-0 mb-3 font-display text-lg font-extrabold">{ws}</p>
        {["🏠 Home", "📁 Projects", "✅ My tasks", "💬 Messages"].map((l, i) => (
          <a key={l} href="#" aria-current={i === 0 ? "page" : undefined} className="rounded-[10px] px-3 py-2 text-sm no-underline outline-none hover:bg-sunken aria-[current=page]:bg-sunken aria-[current=page]:font-semibold focus-visible:outline-2 focus-visible:outline-focus transition-colors">{l}</a>
        ))}
        <a id="tour-settings" href="/demo/settings" className="mt-auto rounded-[10px] px-3 py-2 text-sm no-underline outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">⚙️ Settings</a>
      </nav>
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="m-0 font-display text-3xl font-extrabold">Welcome to {ws} 👋</h1>
          <div className="flex gap-2">
            <Button variant="paper" onClick={() => setTour(true)}>Take the tour</Button>
            <Button id="tour-new">+ New project</Button>
          </div>
        </header>
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Card id="tour-projects" className="flex min-h-64 flex-col items-center justify-center gap-3 p-8 text-center">
            <span aria-hidden="true" className="text-5xl">📁</span>
            <h2 className="m-0 font-display text-xl font-extrabold">No projects yet</h2>
            <p className="m-0 max-w-[40ch] text-fg-muted">Projects hold your tasks, files and chat in one place. Start with one for something you're working on this week.</p>
            <Button>Create your first project</Button>
          </Card>
          <OnboardingChecklist
            id="tour-checklist"
            title="Get set up"
            steps={[
              { id: "account", title: "Create your account", done: done.includes("account") },
              { id: "project", title: "Create a project", description: "Something you're working on this week.", done: done.includes("project"), action: { label: "Mark as done", onClick: () => setDone((d) => [...d, "project"]) } },
              { id: "invite", title: "Invite a teammate", description: "Work is better together.", done: done.includes("invite"), action: { label: "Mark as done", onClick: () => setDone((d) => [...d, "invite"]) } },
              { id: "app", title: "Get the phone app", done: done.includes("app"), action: { label: "Mark as done", onClick: () => setDone((d) => [...d, "app"]) } },
            ]}
          />
        </div>
      </main>
      <Tour
        open={tour}
        onOpenChange={setTour}
        steps={[
          { target: "#tour-nav", title: "Find your way", body: "Everything lives in this menu: projects, your tasks and messages." },
          { target: "#tour-new", title: "Start something", body: "Make a project for anything your team is working on." },
          { target: "#tour-projects", title: "Your projects", body: "Projects show up here once you make one." },
          { target: "#tour-checklist", title: "A few first steps", body: "Tick these off to get the most out of the workspace." },
          { target: "#tour-settings", title: "Settings", body: "Change your profile, invite people and manage billing here." },
        ]}
      />
    </div>
  );
};

const OnboardingApp = () => <Suspense><Home /></Suspense>;

export default OnboardingApp;
