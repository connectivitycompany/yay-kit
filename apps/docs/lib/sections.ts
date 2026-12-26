/**
 * The sections catalog. Each section is one file at sections/<slug>.tsx: the
 * live preview, the code people copy and the registry all use that file.
 */
import type { CatalogCategory, CatalogEntry } from "./catalog";

const s = (slug: string, name: string, description: string, glyph: CatalogEntry["glyph"]): CatalogEntry => ({ slug, name, description, glyph, sources: ["yaykit"], status: "ready" });

export const sectionCatalog: CatalogCategory[] = [
  {
    id: "openings",
    title: "Openings",
    blurb: "The first thing people see.",
    items: [
      s("pick-a-finish", "Pick a Finish", "Visitors change the material behind your headline: foil, marble, thread or glitter.", "spark"),
      s("tear-off-ticket", "Tear-off Ticket", "An event ticket whose stub comes loose when you sign up.", "box"),
      s("fill-in-the-blank", "Fill in the Blank", "A headline the visitor finishes, with a promise to match.", "text"),
    ],
  },
  {
    id: "features",
    title: "Features",
    blurb: "What it does, and how it goes.",
    items: [
      s("sticker-sheet", "Sticker Sheet", "Peel a feature off the sheet to read about it.", "grid"),
      s("annotated-letter", "Annotated Letter", "Features told as a short letter with notes in the margin.", "text"),
      s("parcel-route", "Parcel Route", "How it works, along a delivery line that fills as you scroll.", "list"),
    ],
  },
  {
    id: "proof",
    title: "Proof",
    blurb: "Why people should believe you.",
    items: [
      s("fridge-door", "Fridge Door", "Customer words as notes you can bring to the front.", "chat"),
      s("tape-measure", "Tape Measure", "Your numbers, marked along a tape.", "bars"),
    ],
  },
  {
    id: "prices",
    title: "Prices",
    blurb: "What it costs, without small print.",
    items: [
      s("swing-tags", "Swing Tags", "Three plans on price tags hanging from one rail.", "table"),
      s("live-receipt", "Live Receipt", "A slider and a receipt that adds itself up.", "table"),
    ],
  },
  {
    id: "contact",
    title: "Questions & contact",
    blurb: "For people who want to ask something.",
    items: [
      s("card-drawer", "Card Drawer", "Questions as index cards you pull up from a drawer.", "list"),
      s("postcard", "Postcard", "A contact form on the back of a postcard, stamped when sent.", "chat"),
      s("door-sign", "Door Sign", "Opening hours with a sign that knows if you're open.", "calendar"),
    ],
  },
  {
    id: "endings",
    title: "Endings",
    blurb: "The last push and the last line.",
    items: [
      s("packing-tape", "Packing Tape", "A call to action between two strips of printed tape.", "spark"),
      s("big-name-footer", "Big Name Footer", "Your name in stickers, as wide as the page.", "frame"),
      s("last-page-footer", "Last Page Footer", "A quiet footer, set like the last page of a book.", "lines"),
    ],
  },
];

/** Words people search for, since the names describe the idea and not the job. */
export const sectionAliases: Record<string, string[]> = {
  "pick-a-finish": ["hero", "shader hero", "header"],
  "tear-off-ticket": ["hero", "event", "rsvp", "waitlist", "sign up"],
  "fill-in-the-blank": ["hero", "mad libs", "personalised hero"],
  "sticker-sheet": ["features", "feature grid", "benefits"],
  "annotated-letter": ["features", "story", "about"],
  "parcel-route": ["how it works", "steps", "process", "timeline"],
  "fridge-door": ["testimonials", "reviews", "quotes", "social proof"],
  "tape-measure": ["stats", "statistics", "numbers", "metrics"],
  "swing-tags": ["pricing", "plans", "price table"],
  "live-receipt": ["pricing", "calculator", "estimate", "quote"],
  "card-drawer": ["faq", "questions", "accordion"],
  "postcard": ["contact", "contact form", "message"],
  "door-sign": ["opening hours", "location", "contact", "open now"],
  "packing-tape": ["cta", "call to action", "banner"],
  "big-name-footer": ["footer", "wordmark"],
  "last-page-footer": ["footer", "colophon", "minimal footer"],
};

export const allSections = sectionCatalog.flatMap((c) => c.items);

export const findSection = (slug: string) => {
  for (const category of sectionCatalog) {
    const entry = category.items.find((i) => i.slug === slug);
    if (entry) return { entry, category };
  }
  return null;
};

export const sectionDemo = (slug: string) => `/demo/section/${slug}`;
