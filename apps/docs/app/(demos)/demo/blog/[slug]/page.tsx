import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar, AvatarFallback, Card, Prose, Tag } from "@yaykit/ui";
import { BASE, dateFmt } from "../_lib/config";
import { findPost, posts } from "../_lib/posts";
import { Subscribe } from "../_lib/subscribe";

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const p = findPost((await params).slug);
  return p ? { title: p.title, description: p.excerpt, openGraph: { type: "article", publishedTime: p.date } } : {};
};

const PostPage = async ({ params }: Props) => {
  const post = findPost((await params).slug);
  if (!post) notFound();
  const related = posts.filter((p) => p.slug !== post.slug && p.tags.some((t) => post.tags.includes(t))).slice(0, 2);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10">
      <header className="flex flex-col gap-5">
        <Link href={BASE} className="text-sm font-semibold text-fg-muted hover:text-fg transition-colors">← All posts</Link>
        <div className="flex flex-wrap gap-1.5">{post.tags.map((t) => <Tag key={t} size="sm">{t}</Tag>)}</div>
        <h1 className="m-0 font-display text-[clamp(2.25rem,5.5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-balance">{post.title}</h1>
        <p className="m-0 text-xl leading-relaxed text-fg-muted text-pretty">{post.excerpt}</p>
        <div className="flex items-center gap-3 text-sm text-fg-muted">
          <Avatar><AvatarFallback tone={post.author.tone}>{post.author.initials}</AvatarFallback></Avatar>
          <span className="flex flex-col">
            <span className="font-semibold text-fg">{post.author.name}</span>
            <span><time dateTime={post.date}>{dateFmt.format(new Date(post.date))}</time> · {post.minutes} min read</span>
          </span>
        </div>
      </header>
      <Prose className="max-w-none text-lg">{post.body}</Prose>
      <Card tilt="left" className="flex-row items-center gap-4 p-5">
        <Avatar size="lg"><AvatarFallback tone={post.author.tone}>{post.author.initials}</AvatarFallback></Avatar>
        <div>
          <p className="m-0 font-display font-extrabold">Written by {post.author.name}</p>
          <p className="m-0 text-sm text-fg-muted">{post.author.role} at the studio. Draws cats, cuts vinyl, drinks tea.</p>
        </div>
      </Card>
      {related.length ? (
        <nav aria-labelledby="related-title" className="flex flex-col gap-4">
          <h2 id="related-title" className="m-0 font-display text-2xl font-extrabold">Keep reading</h2>
          <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`${BASE}/${r.slug}`} className="flex h-full flex-col gap-1 rounded-[16px] border-2 border-line p-4 hover:border-fg-muted/60 transition-colors">
                  <span className="font-display font-extrabold">{r.title}</span>
                  <span className="text-sm text-fg-muted">{r.minutes} min read</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <Subscribe />
    </article>
  );
};

export default PostPage;
