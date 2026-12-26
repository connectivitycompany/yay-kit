/* A footer where your name is the picture. Each letter is a sticker. */
const name = "yaykit";
const links = [
  { title: "Shop", items: ["Sheets", "Rolls", "Labels", "Samples"] },
  { title: "Workshop", items: ["About us", "How we print", "Jobs"] },
  { title: "Help", items: ["Delivery", "Returns", "Write to us"] },
];
const tones = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success"];

export default function BigNameFooter() {
  return (
    <footer className="overflow-hidden bg-canvas px-5 pt-16 text-fg sm:px-12 lg:pt-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-14">
        <div className="grid gap-10 sm:grid-cols-3">
          {links.map((g) => (
            <nav key={g.title} aria-label={g.title} className="flex flex-col gap-3">
              <h2 className="m-0 font-display text-lg font-extrabold">{g.title}</h2>
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {g.items.map((l) => <li key={l}><a href="#" className="inline-block rounded-[4px] py-0.5 text-fg-muted underline decoration-transparent decoration-2 underline-offset-4 hover:text-fg hover:decoration-primary">{l}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <p className="m-0 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t-2 border-dashed border-line pt-5 text-sm text-fg-muted"><span>© 2026 YaYKit. Made in one small room.</span><span className="flex gap-5"><a href="#" className="rounded-[4px] underline underline-offset-4">Privacy</a><a href="#" className="rounded-[4px] underline underline-offset-4">Terms</a></span></p>
        <p className="m-0 -mb-[4vw] flex justify-center gap-[1vw]">
          <span className="sr-only">{name}</span>
          {[...name].map((l, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`grid aspect-[4/5] flex-1 place-items-center rounded-t-[2.4vw] border-[max(3px,0.5vw)] border-b-0 border-edge pb-[5%] font-display text-[clamp(3rem,15vw,12rem)] font-extrabold leading-none shadow-sticker transition-[translate,rotate] duration-300 ease-pop hover:-translate-y-[8%] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${tones[i % 3]} ${["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"][i % 4]}`}
            >
              {l}
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
