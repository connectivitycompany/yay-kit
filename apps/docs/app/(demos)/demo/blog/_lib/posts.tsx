import type { ReactNode } from "react";

/* Posts as data. Move to MDX, a CMS or a database when you're ready. */

export interface Author {
  name: string;
  role: string;
  initials: string;
  tone: "tomato" | "sunny" | "mint" | "sky" | "berry";
}
export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
  author: Author;
  minutes: number;
  cover: string;
  body: ReactNode;
}

const maria: Author = { name: "Maria K.", role: "Founder", initials: "MK", tone: "tomato" };
const jonas: Author = { name: "Jonas W.", role: "Illustrator", initials: "JW", tone: "mint" };

export const posts: Post[] = [
  {
    slug: "why-white-edges",
    title: "Why every sticker deserves a white edge",
    excerpt: "The thin white border isn't decoration. It's what makes a sticker read as a sticker from across the room.",
    date: "2026-11-20",
    tags: ["Design", "Printing"],
    author: maria,
    minutes: 4,
    cover: "bg-primary text-on-primary",
    body: (
      <>
        <p>Put a sticker with no border on a dark laptop and the art blurs into the lid. Add a few millimetres of white and suddenly it pops — it looks like an object, not a print.</p>
        <h2>Contrast does the work</h2>
        <p>White is the one colour that separates your art from <em>any</em> surface: black laptops, green bottles, rainbow notebooks. It&apos;s a frame that travels with the sticker.</p>
        <blockquote>A sticker is a tiny poster that has to work on a background you&apos;ll never see.</blockquote>
        <h2>How thick?</h2>
        <ul>
          <li><strong>2 mm</strong> for small stickers under 5 cm.</li>
          <li><strong>3 mm</strong> for most sizes.</li>
          <li><strong>4 mm+</strong> for chunky, playful shapes.</li>
        </ul>
        <p>Go thinner and the cut can nick your art; go thicker and it starts to look like a label.</p>
      </>
    ),
  },
  {
    slug: "drawing-for-die-cut",
    title: "Drawing for die-cut: five things I wish I knew",
    excerpt: "Tiny gaps, thin lines and floating dots — the stuff that looks great on screen and terrible after cutting.",
    date: "2026-11-08",
    tags: ["Illustration", "Guide"],
    author: jonas,
    minutes: 6,
    cover: "bg-success text-on-success",
    body: (
      <>
        <p>After a few hundred sticker designs, here&apos;s my checklist before I send anything to print.</p>
        <ol>
          <li><strong>Close your gaps.</strong> Anything under 1 mm fills in with white.</li>
          <li><strong>Thicken thin lines.</strong> Hairlines vanish at small sizes.</li>
          <li><strong>Group floating bits.</strong> A loose dot becomes its own tiny sticker.</li>
          <li><strong>Mind the corners.</strong> Sharp inner corners round off.</li>
          <li><strong>Print at 100%.</strong> Look at it at real size before you order.</li>
        </ol>
        <p>None of these are rules — just ways to make the cut work with your art instead of against it.</p>
      </>
    ),
  },
  {
    slug: "holo-vs-matte",
    title: "Holo vs matte: which finish for which job?",
    excerpt: "Shine sells, but matte is easier to write on and photographs better. A quick guide to picking.",
    date: "2026-10-29",
    tags: ["Printing", "Guide"],
    author: maria,
    minutes: 3,
    cover: "bg-accent text-on-accent",
    body: (
      <>
        <p>Both finishes use the same tough vinyl underneath. The difference is all on top.</p>
        <h2>Pick holo when…</h2>
        <p>It&apos;s a gift, a limited drop, or anything that should feel special. Holo catches light and people tilt it to see it move.</p>
        <h2>Pick matte when…</h2>
        <p>People will write on it, or you&apos;ll photograph it a lot. No glare means cleaner product shots.</p>
      </>
    ),
  },
  {
    slug: "our-first-year",
    title: "Our first year, in 12 stickers",
    excerpt: "From a kitchen-table cutter to a small studio — a month-by-month look back.",
    date: "2026-10-12",
    tags: ["Studio"],
    author: maria,
    minutes: 5,
    cover: "bg-sky text-ink",
    body: (
      <>
        <p>We started with one cutting machine, a box of vinyl and far too much tea. Twelve months later we&apos;ve shipped to 41 countries.</p>
        <p>The biggest lesson: people don&apos;t buy stickers, they buy a little bit of personality to carry around. Our job is to make that personality look sharp.</p>
      </>
    ),
  },
];

export const allTags = [...new Set(posts.flatMap((p) => p.tags))].sort();
export const findPost = (slug: string) => posts.find((p) => p.slug === slug);
