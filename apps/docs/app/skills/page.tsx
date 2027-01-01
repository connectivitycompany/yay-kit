import Link from "next/link";
import { BlurIn } from "@/components/blur-in";
import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";
import { SkillCard } from "@/components/skill-card";
import { SkillPicker } from "@/components/skill-picker";
import { skillGroups, skillPage } from "@/lib/skills";

export const metadata = guideMetadata("Skills", "Twelve free skills for Claude Code, Cursor and Codex: design, accessibility, React, Next.js, tests, security and more.", "/skills");

const link = "underline decoration-primary decoration-2 underline-offset-2";

const steps = [
  ["Open your project", "Open a terminal in your project’s folder. You need Node.js and an assistant such as Claude Code, Cursor or Codex."],
  ["Paste the line", "The installer asks which assistant you use and puts the files in the right folder."],
  ["Ask for it by name", "In a new chat, write “Use yay-design to make a landing page for my bakery.” Often the assistant picks the right skill by itself."],
] as const;

const SkillsPage = () => (
  <GuidePage
    href="/skills"
    wide
    more={["/guides", "/mcp", "/cli", "/accessibility"]}
    label="Skills"
    title="Get better work from your AI"
    lead="A skill is a short set of instructions your assistant opens when a task needs it. Twelve for everyday web work, free, and they work with or without YaYKit."
  >
    <SkillPicker />
    <GuideSection id="setup" title="Set up in three steps">
      <ol className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
        {steps.map(([name, body], i) => (
          <li key={name} className="flex flex-col gap-1 rounded-[14px] border-2 border-line bg-surface px-4 py-3">
            <span className="font-display font-extrabold">{i + 1}. {name}</span>
            <span className="text-fg-muted">{body}</span>
          </li>
        ))}
      </ol>
    </GuideSection>
    {skillGroups.map(({ id, title, skills }) => (
      <GuideSection key={id} id={id} title={title}>
        {/* a row to swipe on phones, a grid from tablets up */}
        <ul className="relative m-0 -mx-5 flex list-none snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-1 pt-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-1">
          {skills.map((skill, i) => (
            <li key={skill.slug} id={skill.slug} className="w-[88%] min-w-0 shrink-0 snap-start scroll-mt-4 sm:w-[26rem] md:w-auto">
              <BlurIn order={i % 2} className="h-full"><SkillCard skill={skill} /></BlurIn>
            </li>
          ))}
        </ul>
      </GuideSection>
    ))}
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 *:min-w-0">
      <GuideSection id="good" title="Good to know">
        <ul className="m-0 flex list-disc flex-col gap-2 ps-5 text-fg-muted">
          <li>All of them together are fine. Until a skill is needed, your assistant only reads its name and one line about it.</li>
          <li>They’re plain text files. Read them first, and change them as you like.</li>
          <li>The installer is the open <a className={link} href="https://github.com/vercel-labs/skills" target="_blank" rel="noreferrer">skills<span className="sr-only"> (opens in a new tab)</span></a> tool. It counts installs without your name. Put <code className="font-mono">DO_NOT_TRACK=1</code> in front to turn that off.</li>
        </ul>
      </GuideSection>
      <GuideSection id="yaykit" title="Building with YaYKit?">
        <p className="m-0 text-fg-muted">
          Installing all of them also brings <a className={link} href={skillPage("yaykit")} target="_blank" rel="noreferrer">yaykit<span className="sr-only"> (opens in a new tab)</span></a>, which teaches your assistant this kit. It goes well with the <Link href="/mcp" className={link}>MCP server</Link>, which looks up exact props and code.
        </p>
        <p className="m-0 text-fg-muted">In Claude Code, our own command installs them all too:</p>
        <CodeView code="npx -y @yaykit/mcp skills" />
      </GuideSection>
    </div>
  </GuidePage>
);

export default SkillsPage;
