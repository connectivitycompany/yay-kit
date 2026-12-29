import { AiGallery } from "@/components/ai-gallery";
import { CodeView } from "@/components/demo-block";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";

export const metadata = guideMetadata("AI", "React primitives for AI apps: voice, prompts, agents, answers with sources, memory and tone. They work with any model.", "/ai");

const AiPage = () => (
  <GuidePage wide href="/ai" label="AI" title="Good manners for clever machines" lead="Everything around the model: asking, waiting, answering and staying in charge. Bring any model you like. Everything here runs on made-up data.">
    <AiGallery />
    <GuideSection id="use" title="Use one">
      <CodeView code={`import { AgentPlan } from "@yaykit/ui";\n\n<AgentPlan\n  title="A weekend in Porto"\n  steps={plan.steps}\n  started={running}\n  onStart={(ids) => agent.run(ids)}\n  onStop={agent.stop}\n/>`} />
      <p className="m-0 text-fg-muted">The primitives only show and ask. Your own code talks to the model, so keep its key on your server.</p>
    </GuideSection>
  </GuidePage>
);

export default AiPage;
