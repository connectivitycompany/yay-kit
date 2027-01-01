/** The guide pages, in one place: the header menu, search, the sitemap and the footer all read this list. */
export const guides = [
  { href: "/getting-started", label: "Get started", body: "Install YaYKit in Next.js, Vite or any React 19 app.", aliases: ["install", "installation", "introduction", "setup", "set up", "quick start", "vite", "next.js", "tailwind", "npm", "pnpm"] },
  { href: "/guides", label: "Guides", body: "Install in your framework, restyle, build forms, test.", aliases: ["how to", "tutorial", "docs", "framework", "recipes", "blog"] },
  { href: "/icons", label: "Icons", body: "Every animated icon, with search. Click one to copy it.", aliases: ["icon", "animated icons", "svg", "lucide"] },
  { href: "/ai", label: "AI", body: "Voices, plans, answers and agents, by the moment you need them.", aliases: ["ai components", "chatbot", "llm", "assistant", "agent", "copilot", "voice"] },
  { href: "/charts", label: "Charts", body: "Every chart, under the question it answers.", aliases: ["chart", "graph", "data", "visualization", "map", "analytics"] },
  { href: "/backgrounds", label: "Backgrounds", body: "Living backgrounds for heroes and sections, side by side.", aliases: ["background", "hero", "canvas", "stars", "gradient"] },
  { href: "/shaders", label: "Shaders", body: "Foil, glitter and wet ink, painted live behind your content.", aliases: ["shader", "webgl", "glsl", "background", "foil", "glitter"] },
  { href: "/cli", label: "Command line", body: "Find primitives and copy their code from your terminal.", aliases: ["cli", "terminal", "npx", "add", "copy source"] },
  { href: "/mcp", label: "For AI agents", body: "Connect Claude, Cursor or Codex to YaYKit.", aliases: ["mcp", "ai", "claude", "cursor", "codex", "agent"] },
  { href: "/skills", label: "Skills", body: "Twelve skills that make your AI assistant better at web work.", aliases: ["skill", "claude code", "cursor", "codex", "ai", "agent skill", "yay-design", "yay-ui-ux", "yay-review", "yay-a11y", "yay-forms", "yay-speed", "yay-clean", "yay-react", "yay-next", "yay-types", "yay-test", "yay-security", "testing", "typescript", "nextjs", "code review", "clean code"] },
  { href: "/figma", label: "Figma", body: "Colours, corners and text sizes as Figma variables.", aliases: ["design kit", "variables", "design tokens", "tokens json"] },
  { href: "/accessibility", label: "Accessibility", body: "Keyboard, screen readers, contrast and calm mode.", aliases: ["a11y", "reduced motion", "keyboard", "screen reader", "calm mode", "wcag"] },
  { href: "/changelog", label: "Changelog", body: "What changed in each release, and what’s coming next.", aliases: ["releases", "versions", "what’s new", "updates"] },
  { href: "/support", label: "Support", body: "Stuck? Write to us and we’ll help.", aliases: ["help", "contact", "email", "problem", "error", "bug", "not working"] },
] as const;
