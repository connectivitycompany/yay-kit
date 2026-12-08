/**
 * The templates catalog. Each template is a folder of real Next.js routes at
 * app/(demos)/demo/<dir>, so the live demo and the code people copy are the same files.
 */
import type { CatalogCategory, CatalogEntry } from "./catalog";

export interface TemplateInfo {
  pages: { label: string; path: string }[];
  /** what to change first after copying */
  start: string;
}

const t = (slug: string, name: string, description: string, glyph: CatalogEntry["glyph"]): CatalogEntry => ({
  slug,
  name,
  description,
  glyph,
  sources: ["yaykit"],
  status: "ready",
});

export const templateCatalog: CatalogCategory[] = [
  {
    id: "marketing",
    title: "Marketing",
    blurb: "Sites that introduce you.",
    items: [
      t("landing", "Landing page", "Hero, features, how it works, testimonials, pricing, FAQ and a call to action — one long page.", "star"),
      t("motion", "Animated landing", "A landing page that moves: sticker-bomb hero, scroll story, holo cards, rolling stats — and a calm version for reduced motion.", "spark"),
      t("launch", "Product launch", "A waitlist page with a countdown, what's-in-the-box cards, changelog and FAQ.", "spark"),
      t("app", "Mobile app landing", "Phone mockups, how-it-works, store buttons and questions.", "frame"),
      t("event", "Event / conference", "Speakers, a two-day schedule, tickets and a holo hero with a countdown.", "calendar"),
      t("agency", "Agency site", "Services bento, case-study accordion, a morphing process and a contact form.", "star"),
      t("links", "Link in bio", "One page of links for a person or small shop — avatar, peel buttons, socials, sign-up.", "list"),
      t("portfolio", "Portfolio", "A personal site with a project gallery, about, experience timeline and a contact form.", "image"),
    ],
  },
  {
    id: "content",
    title: "Content",
    blurb: "Sites people read.",
    items: [
      t("docs", "Docs site", "Sidebar, ⌘K search, readable pages with code blocks and an “On this page” list.", "lines"),
      t("forum", "Community forum", "Threads by category, a poll, nested replies, a members leaderboard, notifications and a fair cookie banner.", "chat"),
      t("blog", "Blog", "Post list with topic filters, article pages, author cards and an email sign-up.", "text"),
    ],
  },
  {
    id: "apps",
    title: "Apps",
    blurb: "Things people use.",
    items: [
      t("whiteboard", "Whiteboard", "A FigJam-style board: sticky notes, shapes, arrows and a pen, live cursors, ready-made boards, undo and full keyboard support.", "grid"),
      t("inbox", "Email inbox", "Folders, labels and threads, snooze, bulk actions, an AI thread summary, replies and Gmail-style keyboard shortcuts.", "chat"),
      t("pages", "Docs editor", "A Notion-style wiki: a page tree, block editing with a / menu and Markdown shortcuts, comments and sharing.", "text"),
      t("meet", "Video call", "A call screen: participant grid, speaking rings, live captions, screen share, raised hands, chat and people panels.", "frame"),
      t("drive", "Files / Drive", "Folders and files in a grid or list, details and sharing, drag-and-drop uploads with progress, star, rename and trash.", "grid"),
      t("tables", "Spreadsheet / database", "Airtable-style tables: edit cells like a spreadsheet, typed columns, search, filters, hidden fields, totals and a board view.", "table"),
      t("roadmap", "Feedback & roadmap", "Ideas with votes, similar-idea hints, a public roadmap and a changelog, with discussion on each idea.", "list"),
      t("forms", "Form builder", "Build a form with seven question types, preview it with validation, and see the answers as charts.", "check"),
      t("review", "Code review", "A pull request: description, checks, file diffs with line comments, and approve / request changes / merge.", "code"),
      t("pos", "Point of sale + kitchen", "A café till with options, dine-in or takeaway, card or cash with change — and a kitchen display the orders land on.", "box"),
      t("esign", "E-signature", "Sign a contract: fields to fill guided one by one, draw or type a signature, signers in order and an audit trail.", "text"),
      t("devconsole", "Developer console", "An API dashboard: traffic and latency charts, live logs, API keys shown once, and webhooks with test deliveries.", "bars"),
      t("stays", "Stays marketplace", "An Airbnb-style search: list and map side by side, price pins, filters, saved stays and a booking summary.", "grid"),
      t("music", "Music & podcasts", "Playlists and a podcast, a track list, a now-playing bar with seek, shuffle, repeat, speed and a queue.", "spark"),
      t("delivery", "Delivery tracking", "Where's my order: a live map with the courier moving along the route, steps, ETA, courier contact and a rating.", "box"),
      t("bank", "Banking app", "Balance, card freeze, spending chart, savings pots, activity grouped by day and a send-money flow.", "chart"),
      t("writer", "AI writing assistant", "Write with help: rewrite a paragraph shorter, clearer or friendlier, see every change before you accept it, and continue writing.", "text"),
      t("playground", "Prompt playground", "Test a prompt with variables on several models side by side: streaming answers, speed, tokens, cost, votes and the code to ship it.", "spark"),
      t("kb", "Knowledge-base chat", "A help-centre assistant that answers only from your articles, cites every claim, shows the exact passage, and says when it doesn't know.", "chat"),
      t("team", "Team chat", "A Slack / Discord-style workspace: servers, channels and DMs, threads, reactions, @mentions, members and presence.", "chat"),
      t("work", "Work management", "An Asana-style task app: projects with List, Board, Calendar and Timeline views, filters and a task panel with subtasks.", "grid"),
      t("agent", "AI agent workspace", "Chat with an agent while it plans, uses tools and writes files — and asks you before it sends or changes anything.", "spark"),
      t("ai-chat", "AI chat app", "Chat threads, a prompt box with model picker, streaming replies, thinking and tool calls.", "chat"),
      t("crm", "CRM", "A drag-and-drop deal pipeline with stats, plus a searchable contacts table.", "table"),
      t("studio", "Studio booking", "A pilates/salon/clinic site: classes, timetable, prices, team and a 3-step booking flow.", "calendar"),
      t("dashboard", "SaaS dashboard", "Sign-in, a collapsible sidebar, overview stats and charts, orders, customers and settings.", "chart"),
      t("shop", "Online shop", "Product grid, product pages with a gallery, a cart drawer and a three-step checkout.", "box"),
      t("board", "Project board", "A Kanban board; open a ticket for status, notes, comments and activity.", "grid"),
      t("booking", "Booking & scheduling", "A public booking page that only offers free times, and an owner view with the calendar and opening hours.", "calendar"),
      t("invoices", "Invoicing & billing", "Invoices in every real state (overdue, failed, refunded), an editor with live preview, reminders and history.", "table"),
      t("support", "Help desk", "A support inbox: tickets, the conversation, an AI-suggested reply, saved replies, notes and the customer's orders.", "chat"),
      t("creator", "Studio OS", "A home base for freelancers: a setup checklist, bento stats, projects, today's schedule and money in.", "grid"),
      t("status", "Status page", "Is it working? 90 days of uptime per service, past incidents, planned work and email updates.", "bars"),
      t("calendar", "Calendar app", "Week, month, day and agenda; drag to plan, a mini month, calendars you can hide and an event form.", "calendar"),
    ],
  },
  {
    id: "small-business",
    title: "Small business",
    blurb: "For cafés, salons, clinics and offices.",
    items: [
      t("menu", "QR menu & ordering", "Order at the table from a phone: menu, item options, basket and live order status.", "list"),
      t("local", "Local business sites", "Three ready sites (barbershop, skin clinic, law office) with prices, online booking, team, reviews and hours.", "star"),
    ],
  },
  {
    id: "everyday",
    title: "Everyday apps",
    blurb: "Phone-first apps people open daily.",
    items: [
      t("social", "Social app", "Stories, a feed with photo posts, explore and a profile, with a bottom tab bar.", "image"),
      t("fitness", "Fitness tracker", "Activity rings, steps, a sleep chart, food goals and a workout log.", "ring"),
      t("learn", "Online course", "Lessons that unlock in order, video and reading lessons, quizzes that check answers, and a class leaderboard.", "steps"),
      t("split", "Bill splitter", "Shared expenses for a group: who paid, who owes, the fewest payments to settle up, and an add-expense sheet.", "table"),
      t("cinema", "Cinema tickets", "Pick a film and a time, choose seats on the hall map, pay and get a ticket with a QR code.", "grid"),
      t("recipes", "Recipes", "A recipe box: search and tags, recipes that rescale for any number of people, tick-off steps, ratings and comments.", "list"),
      t("travel", "Trip planner", "A day-by-day plan, the weather, boarding passes for every leg, a budget gauge and a packing list.", "calendar"),
      t("journal", "Journal", "Mood, today's page with prompts, habits, a writing streak, past entries and voice notes.", "text"),
    ],
  },
  {
    id: "every-app",
    title: "Every app needs",
    blurb: "The screens behind every product.",
    items: [
      t("settings", "Settings & admin", "Profile, security, notification choices, team and roles, plans and billing, API keys, an audit log and a safe delete.", "toggle"),
      t("onboarding", "Sign-up & onboarding", "Create an account, verify by code, a few questions, name the workspace, invite the team — then a guided tour.", "steps"),
      t("notifications", "Notifications", "A full notifications page: tabs with counts, unread only, grouped by day, bulk actions and inline approvals.", "list"),
    ],
  },
  {
    id: "dashboards",
    title: "Dashboards",
    blurb: "Numbers people check every day.",
    items: [
      t("finance", "Finance dashboard", "Cash-flow Sankey, budget gauge, spending rings and filterable transactions.", "chart"),
      t("marketing", "Marketing dashboard", "KPIs with sparklines, a conversion funnel, channel spend and a campaigns table.", "chart"),
      t("hr", "HR dashboard", "Headcount, a hiring funnel, teams, who's off and a people directory.", "table"),
      t("health", "Health profile", "A patient overview: allergies, vitals, blood pressure, medicines, visits and notes.", "frame"),
    ],
  },
  {
    id: "ai",
    title: "AI apps",
    blurb: "Working with models.",
    items: [
      t("image-studio", "AI image studio", "Prompt with style and shape, four versions to pick from, history and a saved gallery.", "image"),
      t("agents", "Multi-agent chat", "A team of AI agents in one huddle, @mentions, and one-to-one chats.", "chat"),
    ],
  },
];

export const templateInfo: Record<string, TemplateInfo> = {
  menu: { pages: [{ label: "Menu", path: "" }, { label: "Order status", path: "/order" }], start: "_lib/menu.ts — your dishes, prices and options" },
  local: { pages: [{ label: "Barbershop", path: "/barber" }, { label: "Skin clinic", path: "/clinic" }, { label: "Law office", path: "/law" }], start: "_lib/sites.ts — keep the site closest to yours, change the words, delete the others" },
  booking: { pages: [{ label: "Booking page", path: "" }, { label: "Owner view", path: "/admin" }], start: "_lib/store.ts — four functions to swap for your API; _lib/config.ts for your services" },
  invoices: { pages: [{ label: "Invoices", path: "" }, { label: "An overdue invoice", path: "/i2" }, { label: "A failed payment", path: "/i3" }, { label: "New invoice", path: "/new" }], start: "_lib/store.ts — your clients and invoices (the browser keeps them until you connect an API)" },
  support: { pages: [{ label: "Inbox", path: "" }], start: "_lib/data.ts — tickets and saved replies; suggestReply() is where your AI model goes" },
  creator: { pages: [{ label: "Home", path: "" }], start: "_lib/data.ts — your projects, schedule and setup steps" },
  status: { pages: [{ label: "Status", path: "" }], start: "_lib/data.ts — your services, their daily history and incidents" },
  social: { pages: [{ label: "Feed", path: "" }], start: "_lib/data.tsx — people, stories and posts" },
  fitness: { pages: [{ label: "Today", path: "" }], start: "_lib/data.ts — goals, steps, sleep, food and workouts" },
  whiteboard: { pages: [{ label: "Board", path: "" }], start: "_lib/boards.ts — starting boards and cursor paths; connect your realtime store" },
  settings: { pages: [{ label: "Settings", path: "" }], start: "_lib/data.ts — members, roles, plans, keys and the audit log" },
  onboarding: { pages: [{ label: "Sign up", path: "" }, { label: "First run with tour", path: "/app?tour=1" }], start: "page.tsx — the steps; app/page.tsx — the tour targets" },
  notifications: { pages: [{ label: "Notifications", path: "" }], start: "page.tsx — the seed list at the top; swap for your notifications API" },
  inbox: { pages: [{ label: "Inbox", path: "" }], start: "_lib/mail.ts — threads, labels and the AI summaries; swap for your mail API" },
  pages: { pages: [{ label: "Workspace", path: "" }], start: "_lib/pages.ts — the page tree and blocks (the browser keeps edits)" },
  meet: { pages: [{ label: "Call", path: "" }], start: "_lib/call.ts — people and captions; swap FakeFeed for your WebRTC video" },
  drive: { pages: [{ label: "My files", path: "" }], start: "_lib/files.ts — folders and files; swap for your storage API" },
  tables: { pages: [{ label: "Orders", path: "" }], start: "page.tsx — the tables and columns at the top (the browser keeps edits)" },
  roadmap: { pages: [{ label: "Ideas", path: "" }], start: "page.tsx — the seed ideas and changelog at the top" },
  forms: { pages: [{ label: "Builder", path: "" }], start: "page.tsx — the seed questions and answers at the top" },
  review: { pages: [{ label: "Pull request", path: "" }], start: "_lib/pr.ts — the pull request, checks and file contents" },
  pos: { pages: [{ label: "Till", path: "" }, { label: "Kitchen display", path: "/kitchen" }], start: "_lib/store.ts — products, prices, tax and where orders go (the kitchen reads them)" },
  esign: { pages: [{ label: "Sign", path: "" }], start: "page.tsx — the document, fields and signers at the top" },
  devconsole: { pages: [{ label: "Console", path: "" }], start: "page.tsx — makeLine() fakes the log stream; swap for your log source" },
  stays: { pages: [{ label: "Search", path: "" }], start: "_lib/stays.ts — places, prices and where they sit on the map (x, y in %)" },
  music: { pages: [{ label: "Player", path: "" }], start: "_lib/library.ts — playlists, podcasts and tracks; wire play() to an <audio> element" },
  delivery: { pages: [{ label: "Tracking", path: "" }], start: "page.tsx — route points and steps at the top; feed the courier position from your API" },
  bank: { pages: [{ label: "Home", path: "" }], start: "_lib/data.ts — contacts, transactions and savings pots" },
  writer: { pages: [{ label: "Editor", path: "" }], start: "_lib/rewrite.ts — rewrite() is the pretend AI; swap it for your model" },
  playground: { pages: [{ label: "Playground", path: "" }], start: "_lib/models.ts — models, prices and answer(); replace with real API calls" },
  kb: { pages: [{ label: "Help chat", path: "" }], start: "_lib/kb.ts — your articles and find(); point find() at your search index" },
  team: { pages: [{ label: "Workspace", path: "" }], start: "_lib/data.ts — people, channels and messages; swap for your realtime backend" },
  work: { pages: [{ label: "Project", path: "" }], start: "_lib/data.ts — projects, people and tasks (the browser keeps edits)" },
  agent: { pages: [{ label: "Agent", path: "" }], start: "_lib/runs.ts — scripted runs; replace runFor() with your model and tools" },
  forum: { pages: [{ label: "Threads", path: "" }], start: "_lib/data.ts — threads, members and notifications" },
  learn: { pages: [{ label: "Course", path: "" }], start: "_lib/course.ts — lessons, notes and quizzes" },
  split: { pages: [{ label: "Group", path: "" }], start: "_lib/group.ts — people and expenses (kept in the browser)" },
  cinema: { pages: [{ label: "Book tickets", path: "" }], start: "_lib/data.ts — films, times, prices and the hall layout" },
  recipes: { pages: [{ label: "All recipes", path: "" }, { label: "Red lentil soup", path: "/lentil-soup" }], start: "_lib/recipes.ts — your recipes" },
  travel: { pages: [{ label: "Trip", path: "" }], start: "_lib/trip.ts — the trip, its tickets, days and packing list" },
  journal: { pages: [{ label: "Today's page", path: "" }], start: "_lib/store.ts — entries are kept in the browser; prompts and moods live here too" },
  calendar: { pages: [{ label: "Calendar", path: "" }], start: "_lib/data.ts — load and save your events (it uses the browser until then)" },
  finance: { pages: [{ label: "Overview", path: "" }, { label: "Transactions", path: "/transactions" }], start: "_lib/data.ts — your accounts and transactions" },
  marketing: { pages: [{ label: "Overview", path: "" }, { label: "Campaigns", path: "/campaigns" }], start: "_lib/data.ts — your channels and campaigns" },
  hr: { pages: [{ label: "Overview", path: "" }, { label: "People", path: "/people" }], start: "_lib/data.ts — your people, roles and time off" },
  health: { pages: [{ label: "Patient", path: "" }], start: "_lib/data.ts — sample only; connect to your clinical system with consent and access control" },
  board: { pages: [{ label: "Board", path: "" }], start: "_lib/data.ts — your columns, tickets and team" },
  "image-studio": { pages: [{ label: "Create", path: "" }], start: "_lib/generate.ts — replace generate() with your image model" },
  agents: { pages: [{ label: "Huddle", path: "" }], start: "_lib/agents.ts — one system prompt per agent in reply()" },
  landing: { pages: [{ label: "Home", path: "" }], start: "_lib/content.tsx — every word and number on the page" },
  portfolio: { pages: [{ label: "Home", path: "" }], start: "_lib/content.ts — your name, projects and experience" },
  launch: { pages: [{ label: "Home", path: "" }], start: "page.tsx — the product name, date and copy at the top" },
  app: { pages: [{ label: "Home", path: "" }], start: "page.tsx — swap the generated screens for your screenshots" },
  event: { pages: [{ label: "Home", path: "" }], start: "_lib/content.ts — speakers, schedule and tickets" },
  agency: { pages: [{ label: "Home", path: "" }], start: "_lib/content.tsx — services, work and process" },
  links: { pages: [{ label: "Home", path: "" }], start: "page.tsx — `me` and `links` at the top" },
  "ai-chat": { pages: [{ label: "Chat", path: "" }], start: "_lib/data.ts — connect reply() to your model and stream the text" },
  crm: { pages: [{ label: "Pipeline", path: "" }, { label: "Contacts", path: "/contacts" }], start: "_lib/data.ts — your contacts and stages" },
  studio: { pages: [{ label: "Home", path: "" }, { label: "Book", path: "/book" }], start: "_lib/content.ts — classes, timetable, prices" },
  motion: { pages: [{ label: "Home", path: "" }], start: "_lib/content.tsx — words, packs and stats" },
  docs: {
    pages: [
      { label: "Introduction", path: "" },
      { label: "Installation", path: "/installation" },
      { label: "Webhooks", path: "/webhooks" },
    ],
    start: "_lib/pages.tsx — your documentation, page by page",
  },
  blog: {
    pages: [
      { label: "All posts", path: "" },
      { label: "A post", path: "/why-white-edges" },
    ],
    start: "_lib/posts.tsx — your posts and authors",
  },
  dashboard: {
    pages: [
      { label: "Sign in", path: "/sign-in" },
      { label: "Overview", path: "" },
      { label: "Orders", path: "/orders" },
      { label: "Customers", path: "/customers" },
      { label: "Settings", path: "/settings" },
    ],
    start: "_lib/data.ts — swap the sample data for your API",
  },
  shop: {
    pages: [
      { label: "Shop", path: "" },
      { label: "Product", path: "/product/holo-cats" },
      { label: "Checkout", path: "/checkout" },
    ],
    start: "_lib/products.ts — your catalogue (and _lib/cart.tsx for your backend)",
  },
};

export const allTemplates = templateCatalog.flatMap((c) => c.items);

export const findTemplate = (slug: string) => {
  for (const category of templateCatalog) {
    const entry = category.items.find((i) => i.slug === slug);
    if (entry) return { entry, category, info: templateInfo[slug]! };
  }
  return null;
};

export const demoPath = (slug: string, path = "") => `/demo/${slug}${path}`;
