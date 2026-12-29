import { Markdown } from "@yaykit/ui";
import { GuidePage, guideMetadata } from "@/components/guide-page";
import { releases, upcoming } from "@/lib/changelog";
import { REPO_URL } from "@/lib/site";

export const metadata = guideMetadata("Changelog", "What changed in each YaYKit release, and what's coming in the next one.", "/changelog");
export const dynamic = "force-static";

const Entry = ({ id, title, tag, notes }: { id: string; title: string; tag?: string; notes: string[] }) => (
  <section aria-labelledby={id} className="flex flex-col gap-4 border-t-2 border-dashed border-line pt-8">
    <div className="flex flex-wrap items-center gap-3">
      <h2 id={id} className="m-0 font-display text-2xl font-extrabold">{title}</h2>
      {tag ? <span className="rounded-pill bg-accent px-2.5 py-0.5 font-display text-sm font-bold text-on-accent">{tag}</span> : null}
    </div>
    {notes.map((n, i) => <Markdown key={i}>{n}</Markdown>)}
  </section>
);

const ChangelogPage = async () => {
  const [next, done] = await Promise.all([upcoming(), releases()]);
  return (
    <GuidePage href="/changelog" label="Changelog" title="What's new" lead="Every change that reaches npm, newest first.">
      <div className="flex flex-col gap-10">
        {next.length ? <Entry id="next" title="Coming next" tag="Not on npm yet" notes={next} /> : null}
        {done.map((r) => <Entry key={r.versions[0]} id={r.versions[0]!.replace(/\W+/g, "-")} title={r.versions.map((v) => `@yaykit/${v}`).join(", ")} notes={r.notes} />)}
        <p className="m-0 text-fg-muted">
          Every commit is on <a href={REPO_URL} target="_blank" rel="noreferrer" className="underline decoration-primary decoration-2 underline-offset-2">GitHub<span className="sr-only"> (opens in a new tab)</span></a>.
        </p>
      </div>
    </GuidePage>
  );
};

export default ChangelogPage;
