import { CountUp } from "@yaykit/ui";

/* Your numbers, marked along a tape measure. */
const marks = [
  { value: 12, unit: " mm", label: "The smallest sticker we'll cut. Any smaller and it's glitter." },
  { value: 48, unit: " h", label: "From your yes to the parcel leaving, weekends not counted." },
  { value: 3100, unit: "", label: "Small shops who came back for a second roll last year." },
  { value: 0, unit: "", label: "Plastic in the box. Paper tape, paper filling, paper card." },
];

export default function TapeMeasure() {
  return (
    <section className="overflow-hidden bg-canvas py-20 text-fg lg:py-28">
      <h2 className="m-0 mb-14 max-w-[13em] px-5 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] sm:px-12 lg:px-20">We measure twice. Here are the results.</h2>
      <div className="relative bg-accent text-on-accent">
        {/* the ticks: every fifth one longer, every tenth longest */}
        <div
          aria-hidden="true"
          className="h-9"
          style={{
            backgroundImage: "repeating-linear-gradient(to right, currentColor 0 2px, transparent 2px 100px), repeating-linear-gradient(to right, currentColor 0 2px, transparent 2px 50px), repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 10px)",
            backgroundSize: "100% 100%, 100% 66%, 100% 36%",
            backgroundRepeat: "no-repeat",
          }}
        />
        <dl className="m-0 grid gap-x-10 gap-y-9 px-5 pb-10 pt-6 sm:grid-cols-2 sm:px-12 lg:grid-cols-4 lg:px-20">
          {marks.map((m) => (
            <div key={m.label} className="flex flex-col-reverse justify-end gap-2">
              <dt className="max-w-[26ch]">{m.label}</dt>
              <dd className="m-0 font-display text-6xl font-extrabold tracking-[-0.05em] tabular-nums"><CountUp value={m.value} /><span className="text-3xl">{m.unit}</span></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
