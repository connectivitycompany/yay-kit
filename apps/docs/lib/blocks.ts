/**
 * The blocks catalog — whole page sections built only from @yaykit/ui.
 * Same shape as the component catalog, so the sidebar and mobile nav are shared.
 * The source of each block lives in /blocks/<slug>.tsx and is shown as-is in its Code tab.
 */
import { allEntries, type CatalogCategory, type CatalogEntry } from "./catalog";

const b = (slug: string, name: string, description: string, glyph: CatalogEntry["glyph"]): CatalogEntry => ({
  slug,
  name,
  description,
  glyph,
  sources: ["yaykit"],
  status: "ready",
});

export const blockCatalog: CatalogCategory[] = [
  {
    id: "heroes",
    title: "Heroes",
    blurb: "The first thing people see.",
    items: [
      b("hero", "Hero", "A big promise, two buttons, social proof and a pile of stickers.", "star"),
      b("hero-split", "Split hero", "Words on one side, a sticker collage on the other, with an email box.", "frame"),
      b("hero-centered", "Centered hero", "A swapping headline, two buttons and a logo row.", "text"),
      b("hero-app", "App screenshot hero", "A product shot in a browser frame under the headline.", "frame"),
      b("hero-device", "Device scroll hero", "A laptop screen that tilts up flat as it scrolls in.", "frame"),
      b("hero-media", "Media expand hero", "A photo that grows to fill the screen as you scroll.", "image"),
      b("motion-hero", "Sticker-bomb hero", "Stickers pile up as you scroll, then peel away to reveal a swapping headline.", "star"),
    ],
  },
  {
    id: "features",
    title: "Features",
    blurb: "What you offer.",
    items: [
      b("features", "Feature grid", "Six feature cards with icon stickers.", "grid"),
      b("features-bento", "Feature bento", "Mixed-size tiles with live mini components.", "grid"),
      b("features-alternating", "Alternating rows", "Picture and text, swapping sides as you go down.", "lines"),
      b("scroll-story", "Scroll story", "How it works: a laptop gets stickered step by step.", "steps"),
      b("holo-cards", "Holo product cards", "Product cards that tilt and shine.", "frame"),
      b("stats-roll", "Rolling stats", "Numbers that roll up like an odometer.", "chart"),
    ],
  },
  {
    id: "pricing",
    title: "Pricing",
    blurb: "Turning visitors into customers.",
    items: [
      b("pricing", "Pricing cards", "Three plans with a monthly / yearly switch.", "grid"),
      b("pricing-compare", "Plan comparison", "Every feature, every plan, ticks and dashes.", "table"),
      b("pricing-single", "Single plan", "One holo card, one price, one button.", "frame"),
      b("pricing-usage", "Usage pricing", "A slider that prices by quantity.", "slider"),
    ],
  },
  {
    id: "social-proof",
    title: "Social proof",
    blurb: "Other people saying nice things.",
    items: [
      b("testimonials", "Testimonial cards", "Three quotes on tilted paper cards.", "chat"),
      b("testimonials-wall", "Wall of love", "A masonry wall of quotes.", "grid"),
      b("testimonials-marquee", "Quote strip", "Short quotes drifting past.", "bars"),
      b("testimonial-quote", "Big quote", "One big quote with stars and a face.", "text"),
      b("logo-grid", "Logo grid", "Client names in a tidy grid.", "grid"),
      b("logo-strip", "Logo strip", "Client names in a moving strip.", "bars"),
    ],
  },
  {
    id: "cta",
    title: "Calls to action",
    blurb: "The nudge at the end.",
    items: [
      b("cta-banner", "CTA banner", "A bold sunny banner with two buttons.", "pill"),
      b("cta-split", "CTA with mascot", "Dark panel, a big ask, and a mascot watching.", "frame"),
      b("cta-newsletter", "Newsletter", "An email sign-up with a confetti thank-you.", "input"),
      b("faq", "FAQ", "Questions on one side, answers in an accordion.", "list"),
    ],
  },
  {
    id: "navigation",
    title: "Navigation",
    blurb: "Getting around.",
    items: [
      b("nav-floating", "Floating header", "A pill header that floats over the page.", "bars"),
      b("nav-mega", "Mega menu header", "A header with a dropdown of cards.", "menu"),
      b("nav-mobile", "Mobile menu", "A header with a slide-in menu.", "menu"),
      b("footer", "Footer", "Newsletter, link columns and the small print.", "bars"),
    ],
  },
  {
    id: "authentication",
    title: "Authentication",
    blurb: "Getting people in.",
    items: [
      b("sign-in", "Sign in & sign up", "Tabs between signing in and creating an account.", "input"),
      b("signin-split", "Split sign-in", "A picture panel next to the form.", "frame"),
      b("signin-magic", "Magic link", "Sign in with an emailed link — no passwords.", "input"),
      b("signin-social", "Social sign-in", "One-tap buttons for sign-in providers.", "pill"),
    ],
  },
  {
    id: "content",
    title: "Content & pages",
    blurb: "Everything else a site needs.",
    items: [
      b("team", "Team", "Flip cards for the people behind it.", "frame"),
      b("contact", "Contact", "Address card and a contact form.", "input"),
      b("blog-cards", "Blog cards", "Three post cards with tags and read times.", "text"),
      b("changelog", "Changelog", "What's new, on a timeline.", "steps"),
      b("not-found", "404 page", "A friendly mascot when a page is missing.", "star"),
    ],
  },
  {
    id: "commerce",
    title: "Commerce",
    blurb: "Selling things.",
    items: [
      b("cart", "Cart drawer", "A slide-in cart with quantities and a checkout button.", "frame"),
    ],
  },
  {
    id: "application",
    title: "Application",
    blurb: "Screens inside your app.",
    items: [
      b("dashboard", "Dashboard", "Stats, a chart and a sortable table.", "chart"),
      b("settings", "Settings page", "Profile, region and notification switches.", "toggle"),
      b("ticket-panel", "Ticket panel", "A task with status, notes in Markdown and a comment thread.", "chat"),
      b("agent-roster", "Agent roster", "AI agents with presence dots and their last message.", "list"),
      b("patient-header", "Patient header", "Name, allergies and vitals with tiny trend lines.", "frame"),
    ],
  },
  {
    id: "dashboards",
    title: "Dashboards",
    blurb: "Numbers, charts and lists for app screens.",
    items: [
      b("kpi-row", "KPI row", "Four stat cards with trends and sparklines.", "chart"),
      b("cashflow-card", "Cash-flow card", "Money in and out as a Sankey chart.", "chart"),
      b("budget-card", "Budget card", "A budget gauge next to spending rings.", "ring"),
      b("funnel-card", "Funnel card", "A conversion funnel and a channel donut.", "chart"),
      b("transactions-list", "Transactions list", "A list you filter with category:food chips.", "list"),
    ],
  },
];

export const allBlocks = blockCatalog.flatMap((c) => c.items);

export function findBlock(slug: string) {
  for (const category of blockCatalog) {
    const entry = category.items.find((i) => i.slug === slug);
    if (entry) return { entry, category };
  }
  return null;
}

/** Which kit components a block's source imports, linked to their docs pages. */
/** Parts whose docs live under a different page. */
const ALIASES: Record<string, string> = { "link-box": "link-overlay", "confetti-button": "confetti" };

export function componentsUsed(...sources: string[]) {
  const names = sources
    .flatMap((src) => [...src.matchAll(/import\s*\{([^}]*)\}\s*from\s*"@yaykit\/ui"/g)].map((m) => m[1]!))
    .flatMap((list) => list.split(","))
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith("type ") && /^[A-Z]/.test(s));
  const seen = new Set<string>();
  const out: { name: string; slug: string }[] = [];
  for (const n of names) {
    // Button → button, DataTable → data-table, StatValue → stat (part of a family)
    const kebab = n.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
    // exact name first, then a few known pairs, else the longest name it starts with (StatValue → stat)
    const entry =
      allEntries.find((e) => e.slug === (ALIASES[kebab] ?? kebab)) ??
      allEntries
        .filter((e) => e.status === "ready" && kebab.startsWith(`${e.slug}-`))
        .sort((a, b) => b.slug.length - a.slug.length)[0];
    if (entry && !seen.has(entry.slug)) {
      seen.add(entry.slug);
      out.push({ name: entry.name, slug: entry.slug });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
