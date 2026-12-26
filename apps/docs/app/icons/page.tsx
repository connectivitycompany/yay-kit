import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";
import { IconGallery } from "@/components/icon-gallery";

export const metadata = guideMetadata("Icons", "Animated line icons for React that act out what they mean. Search them, hover to play, click to copy.", "/icons");

export default function IconsPage() {
  return (
    <GuidePage wide href="/icons" label="Icons" title="Icons that act it out" lead="Hover one to see it move, pick a color, click it to copy the code. They play by themselves inside any button or link you hover or focus.">
      <IconGallery />
      <GuideSection id="use" title="Use one">
        <CodeView code={`import { AnimatedIcon, Button } from "@yaykit/ui";\n\n// plays when the button is hovered or focused\n<Button><AnimatedIcon name="download" /> Download</Button>\n\n// keeps going while something happens\n<AnimatedIcon name="refresh" playing={saving} />\n\n// on its own, it needs a name\n<AnimatedIcon name="bell" label="Notifications" />\n\n// any color you like\n<AnimatedIcon name="heart" color="#e5484d" />\n\n// a light tint inside the lines\n<AnimatedIcon name="heart" filled color="#e5484d" />`} />
        <p className="m-0 text-fg-muted">Without a color, icons take the color of the text around them. They hold still when someone asks for less motion.</p>
      </GuideSection>
    </GuidePage>
  );
}
