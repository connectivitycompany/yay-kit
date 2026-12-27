import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";
import { ShaderGallery } from "@/components/shader-gallery";

export const metadata = guideMetadata("Shaders", "Twenty live WebGL backgrounds for React: silk, brushed metal, glaze, foil and more. No extra packages.", "/shaders");

export default function ShadersPage() {
  return (
    <GuidePage wide href="/shaders" label="Shaders" title="The material drawer" lead="Silk, metal, porcelain, paper and ink, painted live by the graphics card. Move your pointer: it's the light.">
      <ShaderGallery />
      <GuideSection id="use" title="Put one behind a section">
        <CodeView code={`import { CrumpledFoil } from "@yaykit/ui";\n\n<section className="relative isolate overflow-hidden">\n  <CrumpledFoil className="absolute inset-0 -z-10" />\n  <h1 className="w-fit rounded-card bg-surface p-6">Shiny</h1>\n</section>`} />
        <p className="m-0 text-fg-muted">Give your words a solid card, because the colours behind them keep moving. Shaders pause off screen and in a hidden tab, and calm mode shows one still picture.</p>
      </GuideSection>
      <GuideSection id="own" title="Write your own">
        <CodeView code={`import { Shader } from "@yaykit/ui";\n\nconst stripes = \`\n  vec3 paint(vec2 px) {\n    float wave = 12.0 * sin(px.x / 60.0 + u_time);\n    return mix(u_c[1], u_c[2], step(0.5, fract((px.y + wave) / 40.0)));\n  }\n\`;\n\n<Shader paint={stripes} className="absolute inset-0 -z-10" />`} />
      </GuideSection>
    </GuidePage>
  );
}
