import { SITE_URL } from "@/lib/site";
import { CodeView } from "@/components/demo-block";
import { ShadcnCommand } from "@/components/shadcn-command";
import { GuidePage, GuideRows, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("Command line", "Find YaYKit primitives and copy their source, or a whole template, into your project from the terminal.", "/cli");

const commands = [
  ["search date picker", "Find primitives, helpers, sections, screens and templates in plain words."],
  ["list", "Every category. Add a name, like list Forms, to see what's in it."],
  ["show date-picker", "Import line, props, examples and accessibility notes."],
  ["add gauge", "Copy a primitive's source, and the files it uses, into components/yaykit."],
  ["add useDebounce", "Copy a hook or function the same way."],
  ["section live-receipt", "Copy a page section into components/sections."],
  ["screen fuse-box", "Copy an app screen into components/screens."],
  ["template dashboard", "Copy a whole site into app/dashboard."],
  ["skills", "Add all our assistant skills to Claude Code."],
  ["skill yay-design", "Add only the skills you name."],
  ["check app/page.tsx", "Find names that don't exist and labels that are missing."],
  ["setup", "How to install YaYKit in a project."],
] as const;

const CliPage = () => (
  <GuidePage href="/cli" label="Command line" title="YaYKit in your terminal" lead="Look things up and copy code without leaving your project. Nothing to install: npx fetches it.">
    <GuideSection id="first" title="Copy your first primitive">
      <CodeView code="npx -y @yaykit/mcp add gauge" />
      <p className="m-0 text-fg-muted">
        Do this when you want to own the code and change it. Otherwise, import from <code className="font-mono">@yaykit/ui</code> and get updates. Copied primitives still need the YaYKit styles in your CSS.
      </p>
    </GuideSection>
    <GuideSection id="shadcn" title="With shadcn/ui">
      <p className="m-0 text-fg-muted">Already on shadcn/ui? Use its own command. It copies the same source, installs what it needs and adds one line to your CSS.</p>
      <ShadcnCommand slug="date-picker" />
      <GuideRows
        rows={[
          ["Your theme", "Colours, corners and dark mode come from your shadcn theme, so nothing clashes."],
          ["Your files", "They go into components/yaykit. Your own components/ui is never touched."],
          ["Your accent", "YaYKit's strong accent is called highlight there. Set --yay-color-accent to change it."],
        ]}
      />
      <p className="m-0 text-fg-muted">To type a shorter name, add this to <code className="font-mono">components.json</code>, then run <code className="font-mono">npx shadcn@latest add @yaykit/date-picker</code>.</p>
      <CodeView code={`"registries": {
  "@yaykit": "${SITE_URL}/r/{name}.json"
}`} />
    </GuideSection>
    <GuideSection id="commands" title="Every command">
      <p className="m-0 text-fg-muted">Each one goes after <code className="font-mono">npx -y @yaykit/mcp</code>.</p>
      <GuideRows rows={commands} />
    </GuideSection>
    <GuideSection id="options" title="Options">
      <GuideRows rows={[["--dir src/ui", "Copy somewhere else."], ["--dry-run", "Say what would be written, and write nothing."], ["--force", "Replace files you have changed. Without it, yours are kept."]]} />
    </GuideSection>
  </GuidePage>
);

export default CliPage;
