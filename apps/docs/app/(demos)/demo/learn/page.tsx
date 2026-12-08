"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  ClientOnly,
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Leaderboard,
  LessonList,
  Quiz,
  Skeleton,
  VideoPlayer,
  confetti,
  toast,
  type LessonModule,
} from "@yaykit/ui";
import { VIDEO, classmates, course, notes, outline, quizzes } from "./_lib/course";

const KEY = "doodle-school-done";

const Learn = () => {
  const [done, setDone] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [current, setCurrent] = useState("welcome");
  const [outlineOpen, setOutlineOpen] = useState(false);
  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[]);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {}
  }, [done, loaded]);

  // Lessons unlock in order: everything up to the first unfinished one is open.
  const modules: LessonModule[] = useMemo(() => {
    const order = outline.flatMap((m) => m.lessons.map((l) => l.id));
    const firstOpen = order.find((id) => !done.includes(id));
    const cut = firstOpen ? order.indexOf(firstOpen) : order.length;
    return outline.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) => {
        const at = order.indexOf(l.id);
        return { ...l, state: done.includes(l.id) ? "done" : at === cut ? "current" : at < cut ? "open" : "locked" };
      }),
    }));
  }, [done]);
  const all = modules.flatMap((m) => m.lessons);
  const lesson = all.find((l) => l.id === current)!;
  const me = { id: "me", name: "You", initials: "ME", tone: "tomato" as const, score: done.length * 100, me: true };

  const finish = () => {
    if (done.includes(current)) return;
    const next = [...done, current];
    setDone(next);
    const order = all.map((l) => l.id);
    const following = order[order.indexOf(current) + 1];
    if (following) {
      setCurrent(following);
      toast.success("Lesson done! Next one is unlocked.");
    } else {
      toast.success("You finished the course! 🎉");
      confetti({});
    }
  };

  const list = (
    <LessonList
      title={course.title}
      modules={modules}
      value={current}
      onValueChange={(id) => {
        setCurrent(id);
        setOutlineOpen(false);
      }}
    />
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 flex items-center gap-2 font-display text-xl font-extrabold"><span aria-hidden="true">✏️</span>Doodle School</p>
        <Drawer open={outlineOpen} onOpenChange={setOutlineOpen}>
          <DrawerTrigger asChild><Button variant="paper" size="sm" className="lg:hidden">Lessons</Button></DrawerTrigger>
          <DrawerContent side="left" className="overflow-y-auto"><DrawerHeader><DrawerTitle>Lessons</DrawerTitle></DrawerHeader>{list}</DrawerContent>
        </Drawer>
      </header>
      <div className="grid gap-6 lg:grid-cols-[19rem_1fr] lg:items-start">
        <Card className="hidden p-5 lg:sticky lg:top-6 lg:block">{list}</Card>
        <main className="flex min-w-0 flex-col gap-5">
          <div>
            <p className="m-0 text-sm font-semibold text-fg-muted">{course.title} · with {course.teacher}</p>
            <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{lesson.title}</h1>
          </div>
          {lesson.kind === "quiz" ? (
            <Quiz
              key={current}
              title={lesson.title}
              questions={quizzes[current] ?? []}
              onFinish={(score, total) => {
                if (score >= Math.ceil(total / 2)) finish();
                else toast("Try again to pass — you need half right.");
              }}
            />
          ) : (
            <>
              {lesson.kind === "video" ? <VideoPlayer key={current} title={lesson.title} src={VIDEO} tracks={[{ src: "/media/sticker-demo.vtt", label: "English", srcLang: "en", default: true }]} /> : null}
              <Card className="flex flex-col gap-3 p-5">
                <h2 className="m-0 font-display text-lg font-extrabold">{lesson.kind === "reading" ? "Read" : "Notes"}</h2>
                <p className="m-0 text-lg">{notes[current]}</p>
              </Card>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-fg-muted">{lesson.minutes} min</span>
                {done.includes(current) ? <span className="font-semibold text-success"><span aria-hidden="true">✓ </span>Done</span> : <Button onClick={finish}>Mark as done</Button>}
              </div>
            </>
          )}
          <Card className="p-5"><Leaderboard title="Your class this week" entries={[...classmates, me]} unit="XP" limit={5} /></Card>
        </main>
      </div>
    </div>
  );
};

export default function Page() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-6xl rounded-card" />}><Learn /></ClientOnly>;
}
