import { Button } from "@yaykit/ui";

/* A quiet footer, set like the last page of a book. */
const facts = [
  ["Printed in", "Bristol, on a press called Doris"],
  ["Set in", "Outfit and IBM Plex Sans"],
  ["Paper", "Offcuts from a map maker"],
  ["This edition", "Spring 2026"],
];
const links = ["Shop", "Journal", "Delivery", "Privacy", "Write to us"];

export default function LastPageFooter() {
  return (
    <footer className="bg-surface px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-xl flex-col items-center gap-12 text-center">
        <svg aria-hidden="true" viewBox="0 0 120 24" className="w-32 text-primary" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M4 12h34M82 12h34" /><path d="M60 1c.8 5.9 2.7 8.8 11 11-8.3 2.2-10.2 5.1-11 11-.8-5.9-2.7-8.8-11-11 8.3-2.2 10.2-5.1 11-11Z" fill="currentColor" stroke="none" /></svg>
        <dl className="m-0 grid w-full gap-x-6 gap-y-1 sm:grid-cols-2 sm:gap-y-3">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-fg-muted max-sm:mt-4 sm:text-end">{k}</dt>
              <dd className="m-0 font-semibold sm:text-start">{v}</dd>
            </div>
          ))}
        </dl>
        <nav aria-label="Footer">
          <ul className="m-0 flex list-none flex-wrap justify-center gap-x-7 gap-y-2 p-0">
            {links.map((l) => <li key={l}><a href="#" className="inline-block rounded-[4px] py-1 font-display text-lg font-bold underline decoration-line decoration-2 underline-offset-4 hover:decoration-primary">{l}</a></li>)}
          </ul>
        </nav>
        <Button variant="sunny" asChild><a href="#">Back to page one</a></Button>
        <p className="m-0 text-sm text-fg-muted">© 2026 Your Name. The end.</p>
      </div>
    </footer>
  );
}
