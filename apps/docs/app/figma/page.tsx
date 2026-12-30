import { FigmaFiles } from "@/components/figma-files";
import { GuidePage, GuideRows, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("Figma", "Bring YaYKit's colours, corners, fonts and text sizes into Figma as variables, in light and dark.", "/figma");

const FigmaPage = () => (
  <GuidePage href="/figma" label="Figma" title="The theme, in Figma" lead="Design with the same colours, corners and text sizes your app has. Two small files, one for light and one for dark.">
    <FigmaFiles />
    <GuideSection id="import" title="Put them in Figma">
      <ol className="m-0 flex list-decimal flex-col gap-2 ps-5 leading-relaxed text-fg-muted marker:font-bold marker:text-fg">
        <li>Download both files above.</li>
        <li>In Figma Design, open the Variables view and make a new collection.</li>
        <li>Drag both files in together. Each one becomes a mode.</li>
        <li>Name the modes Light and Dark, and switch any frame between them.</li>
      </ol>
      <p className="m-0 text-fg-muted">
        How many modes a collection can have depends on your Figma plan. Figma explains importing in{" "}
        <a href="https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables" target="_blank" rel="noreferrer" className="rounded-[4px] font-semibold text-fg underline decoration-primary decoration-2 underline-offset-2">its help pages<span className="sr-only"> (opens in a new tab)</span></a>.
      </p>
    </GuideSection>
    <GuideSection id="inside" title="What's inside">
      <GuideRows
        rows={[
          ["color/…", "The same names as in code: color/primary is bg-primary."],
          ["color/chart/1 to 5", "The chart colours, in their fixed order."],
          ["radius/…", "Corners of buttons, cards and pills."],
          ["outline/width", "How thick the outline around a sticker is."],
          ["font/display, font/body", "Font names. Install the fonts to see them."],
          ["text/xs to 7xl", "Text sizes in pixels."],
        ]}
      />
      <p className="m-0 text-fg-muted">These are variables only. There are no ready-drawn buttons or fields yet.</p>
    </GuideSection>
  </GuidePage>
);

export default FigmaPage;
