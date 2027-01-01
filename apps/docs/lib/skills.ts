import { REPO_URL } from "./site";

/** The assistant skills in packages/mcp/skills, in the order the page shows them. */
export const skillGroups = [
  {
    id: "screens",
    title: "For the people using it",
    skills: [
      { slug: "yay-design", line: "Looks like yours, not like a template.", body: "Your assistant settles on an idea, colours and type before it writes any code. Then it opens the page and checks.", ask: "Use yay-design to make a landing page for my bakery." },
      { slug: "yay-ui-ux", line: "Nobody gets stuck.", body: "It uses the screen like a first-time visitor, then fixes confusing steps, weak buttons and missing states.", ask: "Use yay-ui-ux on the booking screen and fix what you find." },
      { slug: "yay-a11y", line: "Works for everyone.", body: "Keyboard, screen reader, contrast and zoom. It fixes the cause and keeps your look.", ask: "Use yay-a11y on the checkout." },
      { slug: "yay-forms", line: "Forms people finish.", body: "Fewer fields, autofill, errors that help, and a payment that can’t be sent twice.", ask: "Use yay-forms to shorten our sign-up." },
    ],
  },
  {
    id: "code",
    title: "For the code behind it",
    skills: [
      { slug: "yay-react", line: "Components that stay simple.", body: "State in the right place, no needless effects, and nothing that redraws for no reason.", ask: "Use yay-react to fix the filter. It shows old results." },
      { slug: "yay-next", line: "Knows the version you have.", body: "It reads the docs for your installed Next.js, then gets server components, caching and actions right.", ask: "Use yay-next to add a page for each product." },
      { slug: "yay-types", line: "Mistakes show up while you type.", body: "Types that only allow what can happen, and a real check on everything that comes from outside.", ask: "Use yay-types to get rid of any in the API folder." },
      { slug: "yay-clean", line: "Less code, same result.", body: "It removes what’s dead and joins what’s repeated in small steps, with the tests after each one.", ask: "Use yay-clean on the orders folder." },
    ],
  },
  {
    id: "ship",
    title: "Before it goes live",
    skills: [
      { slug: "yay-review", line: "Finds the bug before your users do.", body: "Real problems only, worst first. Each one says how it goes wrong and how to fix it.", ask: "Use yay-review on my changes." },
      { slug: "yay-test", line: "Tests that catch real bugs.", body: "It picks what’s worth testing, writes it the way people use the page, and makes sure it can fail.", ask: "Use yay-test on the discount rules." },
      { slug: "yay-security", line: "Closes doors you left open.", body: "Permissions, unsafe input, secrets and sign-in. Each hole comes with who could use it and the fix.", ask: "Use yay-security before we launch." },
      { slug: "yay-speed", line: "Faster, with numbers to prove it.", body: "It measures first, fixes the biggest cause, and measures again. What didn’t help is undone.", ask: "Use yay-speed. The product page feels slow on phones." },
    ],
  },
] as const;

export type Skill = (typeof skillGroups)[number]["skills"][number];
export type SkillSlug = Skill["slug"];

export const SKILLS_SOURCE = "connectivitycompany/yay-kit";
/** What comes after `npx` or `pnpm dlx`. Without a name it installs all of them. */
export const skillInstall = (slug = "'*'") => `skills add ${SKILLS_SOURCE} --skill ${slug}`;
export const skillPage = (slug: string) => `${REPO_URL}/blob/main/packages/mcp/skills/${slug}/SKILL.md`;
