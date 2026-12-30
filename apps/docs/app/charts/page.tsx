import { ChartGallery } from "@/components/chart-gallery";
import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("Charts", "React charts without a chart library: lines, bars, candlesticks, heat maps, forecasts and more, with keyboard and tables.", "/charts");

const ChartsPage = () => (
  <GuidePage wide href="/charts" label="Charts" title="Start with the question" lead="Point at any chart, or focus it and use the arrow keys. They wear your palette's colours and need no chart library.">
    <ChartGallery />
    <GuideSection id="use" title="Use one">
      <CodeView code={`import { WorldMap } from "@yaykit/ui";\n\n<WorldMap\n  title="Orders by country"\n  values={{ NL: 1840, US: 1420, JP: 270 }}\n  markers={[{ lat: 51.92, lng: 4.48, label: "Rotterdam" }]}\n/>`} />
      <p className="m-0 text-fg-muted">Every chart has a name that reads the main numbers and a “Show data” button with the full table, so nobody has to rely on colour or a mouse. The chart colours of each palette are checked for colour blindness.</p>
    </GuideSection>
  </GuidePage>
);

export default ChartsPage;
