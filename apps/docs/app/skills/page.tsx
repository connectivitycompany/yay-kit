import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "next/link";
import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("Skills", "Give Claude Code and other AI assistants the know-how to build, animate and check YaYKit interfaces.", "/skills");
export const dynamic = "force-static";

const asks = [
  "Build a settings page with profile, notifications and a save bar.",
  "Make the sign-up button celebrate once it's done.",
  "Switch this project to the riso palette and check dark mode.",
  "Look through my checkout for missing labels.",
];

const SkillsPage = async () => {
  const file = await readFile(join(process.cwd(), "..", "..", "packages", "mcp", "skill", "SKILL.md"), "utf8");
  return (
    <GuidePage href="/skills" label="Skills" title="Teach your assistant YaYKit" lead="A skill is a short set of instructions your AI assistant reads when it's needed. This one covers which pieces to reach for, how to use motion, and what to check before finishing.">
      <GuideSection id="add" title="Add it to your project">
        <CodeView code="npx -y @yaykit/mcp skill" />
        <p className="m-0 text-fg-muted">
          It writes one file, <code className="font-mono">.claude/skills/yaykit/SKILL.md</code>, which Claude Code picks up by itself. For another assistant, add <code className="font-mono">--dir</code> with the folder it reads skills from.
        </p>
      </GuideSection>
      <GuideSection id="try" title="Then ask for things like">
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {asks.map((a) => <li key={a} className="rounded-[14px] border-2 border-dashed border-line px-4 py-3">“{a}”</li>)}
        </ul>
      </GuideSection>
      <GuideSection id="pair" title="Skill or MCP server?">
        <p className="m-0 text-fg-muted">
          Both, if you can. The skill is the know-how; the <Link href="/mcp" className="underline decoration-primary decoration-2 underline-offset-2">MCP server</Link> looks up the exact props and code. Without the server, the skill uses the <Link href="/cli" className="underline decoration-primary decoration-2 underline-offset-2">command line</Link>.
        </p>
      </GuideSection>
      <GuideSection id="read" title="What's in it">
        <CodeView code={file} />
      </GuideSection>
    </GuidePage>
  );
};

export default SkillsPage;
