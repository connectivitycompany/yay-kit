"use client";

import { useEffect, useRef, useState } from "react";
import { Button, ClientOnly, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Progress, SignaturePad, Skeleton, toast } from "@yaykit/ui";

type FieldKind = "signature" | "initials" | "date" | "name";
interface Field { id: string; kind: FieldKind; page: number; label: string; value?: string; image?: string | null }

const me = "Gor Meshinyan";
const seedFields: Field[] = [
  { id: "f1", kind: "initials", page: 1, label: "Initials on page 1" },
  { id: "f2", kind: "name", page: 2, label: "Your full name" },
  { id: "f3", kind: "date", page: 2, label: "Date" },
  { id: "f4", kind: "signature", page: 2, label: "Your signature" },
];
const signers = [
  { name: "Sam Lee", role: "Lemon Studio", status: "Signed", when: "Today, 09:14" },
  { name: me, role: "Café Lavash", status: "You", when: "" },
  { name: "Leo Adler", role: "Witness", status: "Waiting for you", when: "" },
];

const Inkwell = () => {
  const [fields, setFields] = useState(seedFields);
  const [active, setActive] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<{ image: string | null; typed: string | null }>({ image: null, typed: null });
  const [done, setDone] = useState(false);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const last = useRef<string | null>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  const filled = fields.filter((f) => f.value || f.image).length;
  const next = fields.find((f) => !f.value && !f.image);
  const field = fields.find((f) => f.id === active);
  const today = new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date());

  const fill = (f: Field) => {
    if (f.kind === "date") return setFields((fs) => fs.map((x) => (x.id === f.id ? { ...x, value: today } : x)));
    if (f.kind === "name") return setFields((fs) => fs.map((x) => (x.id === f.id ? { ...x, value: me } : x)));
    last.current = f.id;
    setActive(f.id);
    setDrawn({ image: null, typed: null });
  };
  const goNext = () => {
    if (!next) return;
    refs.current.get(next.id)?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    refs.current.get(next.id)?.focus();
  };

  const box = (f: Field) => {
    const has = f.value || f.image;
    const ask = f.kind === "signature" ? "Sign here" : f.kind === "initials" ? "Initial" : f.kind === "date" ? "Add date" : "Add name";
    return (
      <button
        key={f.id}
        ref={(el) => { if (el) refs.current.set(f.id, el); }}
        type="button"
        onClick={() => fill(f)}
        aria-label={has ? `${f.label}: filled${f.value ? ` (${f.value})` : ""}. Change` : `${ask}: ${f.label}, required`}
        className={`relative inline-flex min-h-12 min-w-40 items-end rounded-[8px] border-2 px-3 py-1 text-start align-middle outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus ${has ? "border-success bg-success/10" : "animate-pulse border-dashed border-[var(--yay-color-warning,var(--yay-color-accent))] bg-[var(--yay-color-warning,var(--yay-color-accent))]/15 motion-reduce:animate-none"}`}
      >
        {f.image ? <img src={f.image} alt="" className="h-12 max-w-56 object-contain" /> : f.value ? <span className={f.kind === "signature" || f.kind === "initials" ? "font-[cursive] text-2xl" : "font-semibold"}>{f.value}</span> : <span className="text-sm font-bold"><span aria-hidden="true">✍ </span>{ask}</span>}
      </button>
    );
  };

  if (done) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-16 text-center">
        <span aria-hidden="true" className="text-6xl">✅</span>
        <h1 ref={doneRef} tabIndex={-1} className="m-0 font-display text-3xl font-extrabold outline-none">You've signed</h1>
        <p className="m-0 text-fg-muted">We emailed you a copy. Leo Adler is next, then everyone gets the final document.</p>
        <ol className="m-0 flex w-full list-none flex-col gap-2 rounded-card border-2 border-line bg-surface p-4 text-start text-sm">
          <li><strong>Sam Lee</strong> signed · Today, 09:14</li>
          <li><strong>{me}</strong> signed · {new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(new Date())} · Chrome on Mac</li>
          <li className="text-fg-muted"><strong>Leo Adler</strong> · invited to sign</li>
        </ol>
        <Button variant="paper" onClick={() => { setDone(false); setFields(seedFields); }}>Start the demo again</Button>
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur">
        <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true">🖋</span>Inkwell</p>
        <div className="flex min-w-40 flex-1 items-center gap-2 text-sm">
          <Progress value={(filled / fields.length) * 100} aria-label="Fields filled" aria-valuetext={`${filled} of ${fields.length} filled`} className="max-w-48" />
          <span className="text-fg-muted">{filled} of {fields.length}</span>
        </div>
        {next ? <Button variant="paper" onClick={goNext}>Next field →</Button> : null}
        <Button disabled={!!next} onClick={() => { setDone(true); toast.success("Signed and sent"); }}>Finish</Button>
      </header>

      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1fr_16rem]">
        <main aria-label="Document" className="flex flex-col gap-6">
          <article className="flex flex-col gap-4 rounded-[8px] bg-white p-8 text-[#1f1f1f] shadow-sticker sm:p-12">
            <p className="m-0 text-xs uppercase tracking-[0.2em] text-[#666]">Page 1 of 2</p>
            <h1 className="m-0 font-serif text-2xl">Sticker Supply Agreement</h1>
            <p className="m-0 font-serif leading-relaxed">This agreement is between <strong>Lemon Studio</strong> (“the Studio”) and <strong>Café Lavash</strong> (“the Client”). The Studio will design and print 300 round menu stickers, 5 cm, for delivery before 12 December 2026.</p>
            <p className="m-0 font-serif leading-relaxed">The Client will pay €180 within 14 days of delivery. Prices include VAT. Files are approved by email before printing; changes after approval may cost extra.</p>
            <div className="flex items-center justify-end gap-2 text-sm text-[#666]">Client initials {box(fields[0]!)}</div>
          </article>
          <article className="flex flex-col gap-4 rounded-[8px] bg-white p-8 text-[#1f1f1f] shadow-sticker sm:p-12">
            <p className="m-0 text-xs uppercase tracking-[0.2em] text-[#666]">Page 2 of 2</p>
            <p className="m-0 font-serif leading-relaxed">Either side can end this agreement with 7 days' notice in writing. This agreement is governed by the laws of Armenia.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1 text-sm"><span className="text-[#666]">Name</span>{box(fields[1]!)}</div>
              <div className="flex flex-col gap-1 text-sm"><span className="text-[#666]">Date</span>{box(fields[2]!)}</div>
              <div className="flex flex-col gap-1 text-sm sm:col-span-2"><span className="text-[#666]">Signature</span>{box(fields[3]!)}</div>
            </div>
          </article>
        </main>
        <aside aria-label="Signers" className="flex flex-col gap-3 lg:sticky lg:top-20 lg:self-start">
          <h2 className="m-0 text-base font-bold">Signers</h2>
          <ol className="m-0 flex list-none flex-col gap-2 p-0">
            {signers.map((s, i) => (
              <li key={s.name} className="flex gap-3 rounded-card border-2 border-line bg-surface p-3 text-sm">
                <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${s.status === "Signed" ? "bg-success text-on-success" : s.status === "You" ? "bg-primary text-on-primary" : "bg-sunken"}`}>{s.status === "Signed" ? "✓" : i + 1}</span>
                <span><strong className="block">{s.name}</strong><span className="text-fg-muted">{s.role} · {s.status === "Signed" ? `Signed ${s.when}` : s.status === "You" ? "Your turn" : s.status}</span></span>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <Dialog open={!!field} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent onCloseAutoFocus={(e) => { e.preventDefault(); if (last.current) refs.current.get(last.current)?.focus(); }}>
          <DialogHeader>
            <DialogTitle>{field?.kind === "initials" ? "Add your initials" : "Add your signature"}</DialogTitle>
            <DialogDescription>By signing you agree this is your legal signature. (Demo — nothing is legally signed.)</DialogDescription>
          </DialogHeader>
          <SignaturePad key={active ?? "none"} label={field?.kind === "initials" ? "Initials" : "Signature"} onValueChange={setDrawn} />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setActive(null)}>Cancel</Button>
            <Button
              disabled={!drawn.image && !drawn.typed?.trim()}
              onClick={() => {
                setFields((fs) => fs.map((x) => (x.id === active ? (drawn.image ? { ...x, image: drawn.image, value: undefined } : { ...x, value: drawn.typed?.trim(), image: undefined }) : x)));
                setActive(null);
                setDrawn({ image: null, typed: null });
              }}
            >
              Adopt and sign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const EsignPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-5xl rounded-card" />}><Inkwell /></ClientOnly>;

export default EsignPage;
