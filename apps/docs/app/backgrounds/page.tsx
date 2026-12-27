import { BackgroundGallery } from "@/components/background-gallery";
import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("Backgrounds", "Living React backgrounds for heroes and sections: circuits, blueprints, strings, stars, rain and more. Try them side by side.", "/backgrounds");

export default function BackgroundsPage() {
  return (
    <GuidePage wide href="/backgrounds" label="Backgrounds" title="Something behind it all" lead="Move your pointer over them, and click. Each one uses your palette's colours.">
      <BackgroundGallery />
      <GuideSection id="use" title="Put one behind a section">
        <CodeView code={`import { Topography } from "@yaykit/ui";\n\n<section className="relative isolate overflow-hidden">\n  <Topography className="absolute inset-0 -z-10" />\n  <h1>Off the map</h1>\n</section>`} />
        <p className="m-0 text-fg-muted">They pause off screen and in a hidden tab, screen readers skip them, and calm mode shows one still picture.</p>
      </GuideSection>
    </GuidePage>
  );
}
