import { PostList } from "./_lib/post-list";
import { Subscribe } from "./_lib/subscribe";

export default function BlogHome() {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-3">
        <h1 className="m-0 font-display text-[clamp(2.5rem,6vw,4.25rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-balance">Notes from a tiny sticker studio</h1>
        <p className="m-0 max-w-[52ch] text-lg text-fg-muted">Design tips, printing nerdery and the occasional cat. A new post every other week.</p>
      </header>
      <PostList />
      <Subscribe />
    </div>
  );
}
