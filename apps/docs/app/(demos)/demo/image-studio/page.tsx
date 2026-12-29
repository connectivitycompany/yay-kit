"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Card, CardHeader, CardTitle, EmptyState, Masonry, MorphIcon, Progress, PromptInput, SegmentedControl, SuggestionChips, cn } from "@yaykit/ui";
import { ArtView } from "./_lib/art";
import { generate, starters, type Art } from "./_lib/generate";

type Run = { id: number; prompt: string; style: string; ratio: string; arts: Art[] };

const styles = [
  { value: "pop", label: "Pop" },
  { value: "pastel", label: "Pastel" },
  { value: "riso", label: "Riso" },
  { value: "ink", label: "Ink" },
];
const ratios = [
  { value: "1:1", label: "1:1" },
  { value: "4:5", label: "4:5" },
  { value: "16:9", label: "16:9" },
];

const ImageStudio = () => {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("pop");
  const [ratio, setRatio] = useState("1:1");
  const [runs, setRuns] = useState<Run[]>([]);
  const [busy, setBusy] = useState<{ prompt: string; p: number } | null>(null);
  const [saved, setSaved] = useState<Art[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const run = (text: string) => {
    const p = text.trim();
    if (!p || busy) return;
    setPrompt("");
    setBusy({ prompt: p, p: 0 });
    let v = 0;
    timer.current = setInterval(() => {
      v += 8 + Math.round(Math.random() * 6);
      if (v >= 100) {
        clearInterval(timer.current!);
        timer.current = null;
        const arts = generate(p, style, ratio);
        setRuns((r) => [{ id: Date.now(), prompt: p, style, ratio, arts }, ...r]);
        setSelected(arts[0]!.id);
        setBusy(null);
      } else setBusy({ prompt: p, p: v });
    }, 160);
  };
  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setBusy(null);
  };
  const latest = runs[0];
  const isSaved = (a: Art) => saved.some((s) => s.id === a.id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <section aria-label="Result" className="rounded-[24px] border-[3px] border-dashed border-line bg-sunken/60 p-4 sm:p-6">
          {busy ? (
            <div className="flex flex-col gap-4">
              <p className="m-0 font-display text-lg font-extrabold">Making “{busy.prompt}”…</p>
              <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="aspect-square animate-pulse rounded-[18px] border-[3px] border-edge bg-surface motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </div>
              <Progress value={busy.p} aria-label="Generating" />
            </div>
          ) : latest ? (
            <div className="flex flex-col gap-4">
              <p className="m-0 font-display text-lg font-extrabold">“{latest.prompt}” <span className="text-sm font-semibold text-fg-muted">· {latest.style} · {latest.ratio}</span></p>
              <ul className="m-0 mx-auto grid w-full max-w-xl list-none grid-cols-2 gap-3 p-0" aria-label="Four versions">
                {latest.arts.map((a, i) => (
                  <li key={a.id} className="relative">
                    <button
                      type="button"
                      aria-pressed={selected === a.id}
                      aria-label={`Version ${i + 1}`}
                      onClick={() => setSelected(a.id)}
                      className={cn("block w-full rounded-[20px] outline-none transition-transform ease-pop focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus", selected === a.id && "-rotate-1 scale-[1.02] [&>div]:border-fg")}
                    >
                      <ArtView art={a} />
                    </button>
                    <button
                      type="button"
                      aria-label={isSaved(a) ? `Remove version ${i + 1} from saved` : `Save version ${i + 1}`}
                      onClick={() => setSaved((s) => (isSaved(a) ? s.filter((x) => x.id !== a.id) : [a, ...s]))}
                      className="absolute end-2 top-2 grid size-10 place-items-center rounded-full border-[3px] border-edge bg-surface text-fg shadow-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
                    >
                      <MorphIcon icon="heart" active={isSaved(a)} className="size-5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState headingLevel={2} title="Describe a sticker" description="Pick a style and a shape, then say what you'd like. You'll get four versions to choose from." />
          )}
        </section>

        <PromptInput
          label="Describe your sticker"
          placeholder="A sleepy cat on a lemon…"
          value={prompt}
          onValueChange={setPrompt}
          onSubmit={run}
          busy={Boolean(busy)}
          onStop={stop}
          tools={
            <div className="flex flex-wrap gap-2">
              <SegmentedControl aria-label="Style" size="sm" options={styles} value={style} onValueChange={setStyle} />
              <SegmentedControl aria-label="Shape" size="sm" options={ratios} value={ratio} onValueChange={setRatio} />
            </div>
          }
        />
        {!runs.length && !busy ? <SuggestionChips label="Try" suggestions={starters} onSelect={run} /> : null}
      </div>

      <aside className="flex flex-col gap-6" aria-label="History and saved">
        <Card className="p-5">
          <CardHeader><CardTitle as="h2">History</CardTitle></CardHeader>
          {runs.length ? (
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {runs.map((r) => (
                <li key={r.id} className="flex items-center gap-3">
                  <span className="w-12 shrink-0"><ArtView art={r.arts[0]!} className="rounded-[10px] border-2" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{r.prompt}</span>
                    <span className="text-xs text-fg-muted">{r.style} · {r.ratio}</span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => setPrompt(r.prompt)} aria-label={`Reuse “${r.prompt}”`}>Reuse</Button>
                </li>
              ))}
            </ol>
          ) : (
            <p className="m-0 text-sm text-fg-muted">Your prompts show up here.</p>
          )}
        </Card>
        <Card className="p-5">
          <CardHeader><CardTitle as="h2">Saved ({saved.length})</CardTitle></CardHeader>
          {saved.length ? (
            <Masonry columns={{ minWidth: 110 }} gap={10}>
              {saved.map((a) => <ArtView key={a.id} art={a} />)}
            </Masonry>
          ) : (
            <p className="m-0 text-sm text-fg-muted">Tap the heart on a version to keep it.</p>
          )}
        </Card>
      </aside>
    </div>
  );
};

export default ImageStudio;
