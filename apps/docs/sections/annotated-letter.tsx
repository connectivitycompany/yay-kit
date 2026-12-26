import { HighlighterText } from "@yaykit/ui";

/* Features explained as a short letter, with notes in the margin. */
const lines: { text: string; mark: string; rest: string; note: string; tone: "sunny" | "mint" | "tomato" }[] = [
  { text: "You write the way you always do, and the page ", mark: "saves as you type", rest: ". There is no button for it, because nobody remembers the button.", note: "Works on the train too. It catches up when you're back online.", tone: "sunny" },
  { text: "When somebody disagrees, they leave a note next to the sentence. You answer it, or you ", mark: "press once to accept", rest: " and the sentence changes.", note: "Every old version is kept for a year. Nothing is ever really gone.", tone: "mint" },
  { text: "When it's finished you ", mark: "send a link", rest: ". It opens on any phone, without an account, and looks like you meant it to.", note: "Add a password or an end date if it's private.", tone: "tomato" },
];

export default function AnnotatedLetter() {
  return (
    <section className="bg-surface px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <h2 className="m-0 max-w-[14em] font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.045em]">Here is how your Tuesday goes</h2>
        <div className="flex flex-col gap-10">
          {lines.map((l) => (
            <div key={l.mark} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-14">
              <p className="m-0 text-xl leading-[1.7] sm:text-2xl sm:leading-[1.65]">{l.text}<HighlighterText tone={l.tone}>{l.mark}</HighlighterText>{l.rest}</p>
              <p className="m-0 flex -rotate-1 gap-3 self-center text-fg-muted">
                <svg aria-hidden="true" viewBox="0 0 48 24" className="mt-1 h-5 w-10 shrink-0 text-primary rtl:-scale-x-100 max-lg:rotate-90" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M45 5C32 3 18 6 5 16M5 16l3-9M5 16l9 2" /></svg>
                {l.note}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
