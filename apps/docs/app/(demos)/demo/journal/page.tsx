"use client";

import { useEffect, useMemo, useState } from "react";
import { AudioPlayer, Button, Card, ClientOnly, HabitGrid, HeatMap, MoodSlider, Skeleton, Textarea, toast, type Habit } from "@yaykit/ui";
import { KEY, MOODS, PROMPTS, iso, seed, streak, type Entry } from "./_lib/store";

const MOOD_EMOJI = ["😣", "😕", "😐", "🙂", "😄"];

const Journal = () => {
  const today = iso(new Date());
  const [entries, setEntries] = useState<Entry[]>(seed);
  const [loaded, setLoaded] = useState(false);
  const [mood, setMood] = useState(3);
  const [text, setText] = useState("");
  const [shown, setShown] = useState(5);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setEntries(JSON.parse(raw) as Entry[]);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {}
  }, [entries, loaded]);

  const [habits, setHabits] = useState<Habit[]>(() => {
    const d = (n: number) => iso(new Date(Date.now() - n * 86_400_000));
    return [
      { id: "walk", name: "Walk", emoji: "🚶", done: [d(1), d(2), d(3), d(5)] },
      { id: "read", name: "Read", emoji: "📖", done: [d(1), d(2), d(4)] },
      { id: "water", name: "Water", emoji: "💧", done: [d(1), d(2), d(3), d(4), d(5), d(6)] },
    ];
  });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`${KEY}-habits`);
      if (raw) setHabits(JSON.parse(raw) as Habit[]);
    } catch {}
  }, []);
  const toggleHabit = (id: string, day: string, on: boolean) =>
    setHabits((hs) => {
      const next = hs.map((h) => (h.id === id ? { ...h, done: on ? [...h.done, day] : h.done.filter((x) => x !== day) } : h));
      try {
        localStorage.setItem(`${KEY}-habits`, JSON.stringify(next));
      } catch {}
      return next;
    });
  const todays = entries.find((e) => e.date === today);
  useEffect(() => {
    if (todays) {
      setMood(todays.mood);
      setText(todays.text);
    }
    // only when today's entry first appears (after loading)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const heat = useMemo(() => Object.fromEntries(entries.map((e) => [e.date, e.mood + 1])), [entries]);
  const days = streak(entries, today);
  const past = [...entries].filter((e) => e.date !== today).reverse();
  const fmt = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
  const parse = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y!, m! - 1, d!);
  };

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="m-0 text-sm font-semibold text-fg-muted">{new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(new Date())}</p>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Today's page</h1>
        </div>
        <p className="m-0 rounded-pill border-2 border-line bg-surface px-3 py-1 text-sm font-semibold">
          <span aria-hidden="true">🔥 </span>{days} day streak
        </p>
      </header>

      <Card className="flex flex-col gap-5 p-5">
        <MoodSlider value={mood} onValueChange={setMood} moods={MOODS} label="How are you feeling?" />
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) {
              toast.danger("Write a line first — even one word is fine.");
              return;
            }
            setEntries((all) => [...all.filter((x) => x.date !== today), { date: today, mood, text: text.trim() }]);
            toast.success(todays ? "Today's page updated" : "Saved. See you tomorrow!");
          }}
        >
          <div role="group" aria-label="Need a prompt?" className="flex flex-wrap gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setText((t) => (t ? `${t}\n\n${p} ` : `${p} `))}
                className="rounded-pill border-2 border-dashed border-line px-3 py-1 text-sm outline-none hover:border-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
          <label htmlFor="entry" className="text-sm font-semibold">Write it down</label>
          <Textarea id="entry" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="A few lines is plenty." />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-fg-muted">{text.trim() ? text.trim().split(/\s+/).length : 0} words · saved only on this device</span>
            <Button type="submit">{todays ? "Update" : "Save today"}</Button>
          </div>
        </form>
      </Card>

      <Card className="p-5"><h2 className="sr-only">Habits</h2><HabitGrid habits={habits} onToggle={toggleHabit} title="Little habits" /></Card>

      <Card className="p-5">
        <HeatMap data={heat} weeks={18} label="Days you wrote" unit="mood points" />
        <p className="m-0 mt-2 text-xs text-fg-muted">Darker squares are better days.</p>
      </Card>

      <section aria-labelledby="past" className="flex flex-col gap-3">
        <h2 id="past" className="m-0 font-display text-xl font-extrabold">Earlier</h2>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {past.slice(0, shown).map((e) => (
            <li key={e.date}>
              <Card className="flex flex-col gap-3 p-4">
                <p className="m-0 flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden="true" className="text-xl">{MOOD_EMOJI[e.mood]}</span>
                  {fmt.format(parse(e.date))}
                  <span className="text-fg-muted">· {MOODS[e.mood]}</span>
                </p>
                <p className="m-0 whitespace-pre-line">{e.text}</p>
                {e.voice ? <AudioPlayer src="/media/voice-note.wav" title="Voice note" byline="0:07 · recorded on your phone" /> : null}
              </Card>
            </li>
          ))}
        </ul>
        {shown < past.length ? <Button variant="paper" className="self-center" onClick={() => setShown((n) => n + 10)}>Show more</Button> : null}
      </section>
    </main>
  );
};

const Page = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-2xl rounded-card" />}><Journal /></ClientOnly>;

export default Page;
