import Link from "next/link";
import { CalmDemo } from "@/components/calm-demo";
import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideRows, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("Accessibility", "How YaYKit handles keyboards, screen readers, contrast, right-to-left languages and reduced motion, and what's left for you.", "/accessibility");

export default function AccessibilityPage() {
  return (
    <GuidePage href="/accessibility" label="Accessibility" title="Playful for everyone" lead="The looks are loud, the basics are not up for debate. Here's what YaYKit does for you, and what it can't do without you.">
      <GuideSection id="calm" title="Calm mode">
        <p className="m-0 text-fg-muted">When someone's system asks for less motion, movement stops and only what helps stays. You can also ask for it yourself, for the page or one part of it.</p>
        <CalmDemo />
        <CodeView code={`<section data-motion="reduce">…</section>`} />
        <p className="m-0 text-fg-muted">Doing your own animation? <code className="font-mono">useCalm()</code> tells you when to hold still.</p>
      </GuideSection>
      <GuideSection id="keys" title="Keyboard">
        <GuideRows
          mono={false}
          rows={[
            ["Tab", "Goes to every control, with a dashed line around the one you're on."],
            ["Enter or Space", "Presses buttons, opens menus, ticks boxes."],
            ["Arrow keys", "Move inside tabs, menus, sliders, radio groups and calendars."],
            ["Escape", "Closes dialogs, menus and tooltips. Dialogs hand focus back to what opened them."],
            ["Typing", "Jumps to a match in menus and lists."],
          ]}
        />
      </GuideSection>
      <GuideSection id="readers" title="Screen readers">
        <p className="m-0 text-fg-muted">
          Menus, dialogs, tabs and other tricky parts are built on Radix UI, so roles and focus behave as expected. Animated text is read as one phrase, not letter by letter, and decoration is hidden. Each <Link href="/primitives" className="underline decoration-primary decoration-2 underline-offset-2">primitive's page</Link> says what is announced.
        </p>
      </GuideSection>
      <GuideSection id="colour" title="Colour and direction">
        <p className="m-0 text-fg-muted">
          The built-in palettes aim for 4.5:1 text contrast in light and dark. If you build your own on the <Link href="/themes" className="underline decoration-primary decoration-2 underline-offset-2">Themes</Link> page, it checks the contrast as you go. Layouts use start and end instead of left and right, so they flip for right-to-left languages.
        </p>
      </GuideSection>
      <GuideSection id="you" title="What's left for you">
        <GuideRows
          mono={false}
          rows={[
            ["Icon-only buttons", "Give them an aria-label."],
            ["Dialogs", "Always include a DialogTitle."],
            ["Charts, tables, carousels", "Fill in the title, caption or label."],
            ["Tooltips", "Extra hints only. Touch screens can't hover."],
            ["Pictures", "Say what they show in alt, or leave it empty if they're decoration."],
          ]}
        />
        <p className="m-0 text-fg-muted">This finds the ones you missed:</p>
        <CodeView code="npx -y @yaykit/mcp check app/page.tsx" />
      </GuideSection>
    </GuidePage>
  );
}
