import { cn } from "@yaykit/ui";

/* Every link on the site, set like the index at the back of a book. */
const index: [string, string, string?][] = [
  ["Accounts, closing", "#close", "41"], ["Accounts, opening", "#open", "12"], ["Beds, camp", "#camp", "88"], ["Beds, proper", "#beds", "86"],
  ["Bicycles", "#bikes", "30"], ["Complaints", "#complaints", "2"], ["Contact", "#contact", "9"], ["Cookies, edible", "#biscuits", "54"], ["Cookies, the other kind", "#cookies", "114"],
  ["Gift cards", "#gifts", "61"], ["Groups of ten or more", "#groups", "72"], ["Help", "#help", "10"], ["Jobs", "#jobs", "97"], ["Lost things", "#lost", "33"],
  ["Prices", "#prices", "20"], ["Privacy", "#privacy", "112"], ["Refunds", "#refunds", "22"], ["Routes, easy", "#easy", "45"], ["Routes, regretted", "#hard", "49"], ["Weather", "#weather", "7"],
];
const letters = [...new Set(index.map(([word]) => word[0]!))];

const IndexFooter = () => (
  <footer className="bg-surface px-5 pb-10 pt-16 text-fg sm:px-12 lg:pt-24">
    <div className="mx-auto max-w-6xl">
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-b-4 border-fg pb-5">
        <h2 className="m-0 font-display text-[clamp(3rem,9vw,7rem)] font-extrabold leading-[0.85] tracking-[-0.06em]">Index</h2>
        <p className="m-0 max-w-[34ch] text-lg text-fg-muted">Walks, huts and hot soup along 300 km of coast. If it isn&apos;t listed here, we don&apos;t do it.</p>
      </div>
      <nav aria-label="Index" className="columns-1 gap-12 min-[30rem]:columns-2 lg:columns-4">
        {letters.map((l) => (
          <div key={l} className="mb-6 break-inside-avoid">
            <h3 className="m-0 mb-1 font-display text-2xl font-extrabold text-primary">{l}</h3>
            <ul className="m-0 list-none p-0">
              {index.filter(([w]) => w[0] === l).map(([word, href, page], i, all) => {
                const [head, sub] = word.split(", "), same = i > 0 && all[i - 1]![0].split(", ")[0] === head;
                return (
                  <li key={word}>
                    <a href={href} aria-label={word} className={cn("flex items-baseline gap-2 rounded-[4px] py-1 text-lg outline-none hover:text-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus", same && "ps-5")}>
                      <span>{same ? sub : word}</span><span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-fg-muted/60" /><span className="tabular-nums text-fg-muted">{page}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <p className="m-0 mt-8 flex flex-wrap justify-between gap-x-6 gap-y-1 text-fg-muted"><span>Saltline Walks, founded on a wet Tuesday</span><span>Page 116 of 116</span></p>
    </div>
  </footer>
);

export default IndexFooter;
