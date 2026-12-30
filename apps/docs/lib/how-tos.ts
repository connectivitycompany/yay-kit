/** The guides under /guides. Each one's text is a Markdown file in the guides folder, named after its slug. */
export interface HowTo {
  slug: string;
  title: string;
  description: string;
  aliases: string[];
}

const g = (slug: string, title: string, description: string, aliases: string[] = []): HowTo => ({ slug, title, description, aliases });

export const howToGroups: { title: string; blurb: string; items: HowTo[] }[] = [
  {
    title: "Install",
    blurb: "Pick what you build with.",
    items: [
      g("nextjs", "Next.js", "Install YaYKit in a Next.js app with the App Router.", ["next", "app router", "install next.js"]),
      g("nextjs-pages", "Next.js with pages", "Install YaYKit in a Next.js app with a pages folder.", ["pages router", "_app"]),
      g("vite", "Vite", "Install YaYKit and Tailwind CSS in a React app with Vite.", ["react app", "install vite"]),
      g("react-router", "React Router and Remix", "Install YaYKit in React Router as a framework, the new home of Remix.", ["remix", "loader"]),
      g("tanstack-router", "TanStack Router", "Install YaYKit in an app with TanStack Router.", ["tanstack", "file routes"]),
      g("astro", "Astro", "Use YaYKit in an Astro site, and only wake up the parts that need it.", ["islands", "client:load"]),
      g("storybook", "Storybook", "See your pieces in Storybook, with a light and dark switch.", ["stories", "preview.tsx"]),
    ],
  },
  {
    title: "Make it yours",
    blurb: "Change the look, or build on top.",
    items: [
      g("styling", "Colours, corners and fonts", "The theme's names, and how to change colours, corners, text sizes and fonts.", ["tokens", "css variables", "customize", "theming", "tailwind classes", "radius", "shadow"]),
      g("dark-mode", "Dark mode", "A theme switch that follows the system, remembers a choice and doesn't flash.", ["color mode", "data-theme", "flash", "theme switcher"]),
      g("your-own-primitives", "Your own primitives", "Wrap a primitive, give its looks to a link, or add your own variant.", ["composition", "asChild", "variants", "extend", "cva"]),
      g("server-components", "Server components", "What works on the server in Next.js, and what needs a client file.", ["rsc", "use client", "app router"]),
    ],
  },
  {
    title: "Everyday jobs",
    blurb: "Things most apps need, start to finish.",
    items: [
      g("forms", "Forms", "Check a form and show what's wrong, with React alone or React Hook Form.", ["react hook form", "validation", "useForm", "contact form"]),
      g("ask-before-deleting", "Ask before deleting", "Ask a yes or no question from code and wait for the answer.", ["confirm", "are you sure", "overlay manager", "imperative dialog"]),
      g("search-a-list", "Search a list from your server", "Search, load more and never show an old answer.", ["infinite scroll", "load more", "cursor", "async list"]),
      g("testing", "Testing", "Test an app that uses YaYKit with Vitest and Testing Library.", ["vitest", "jest", "jsdom", "testing library", "unit test"]),
    ],
  },
  {
    title: "Unusual places",
    blurb: "When your app isn't the whole page.",
    items: [
      g("shadow-dom", "Shadow DOM", "Put YaYKit in a browser extension or a widget for other sites.", ["browser extension", "web component", "widget", "embed"]),
      g("iframe", "Iframe", "Draw your pieces into a frame, menus and dialogs included.", ["preview", "page builder", "frame"]),
    ],
  },
  {
    title: "The project",
    blurb: "Keep up, or join in.",
    items: [
      g("upgrading", "Upgrading", "Move to a newer version, and what to look at first.", ["update", "migration", "breaking changes", "version"]),
      g("contributing", "Contributing", "Report a bug or send a change to YaYKit.", ["pull request", "open source", "issue", "github"]),
    ],
  },
];

export const howTos = howToGroups.flatMap(({ title, items }) => items.map((item) => ({ ...item, group: title })));
