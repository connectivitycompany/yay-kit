import { ClipboardButton } from "@yaykit/ui";
import { GuidePage, GuideSection, guideMetadata } from "@/components/guide-page";
import { SupportForm } from "@/components/support-form";
import { REPO_URL } from "@/lib/site";
import { SUPPORT_EMAIL } from "@/lib/support";
import Link from "next/link";

export const metadata = guideMetadata("Support", "Stuck while installing or using YaYKit? Write to us with the form or by email.", "/support");

const link = "rounded-[4px] font-bold text-fg underline decoration-primary decoration-2 underline-offset-2";

const SupportPage = () => (
  <GuidePage href="/support" label="Support" title="Stuck? Write to us" lead="Tell us what happened while you were installing or using YaYKit, and we’ll help you sort it out.">
    <SupportForm direct={Boolean(process.env.RESEND_API_KEY)} />
    <GuideSection id="email" title="Rather use your own email?">
      <div className="flex flex-wrap items-center gap-3">
        <a href={`mailto:${SUPPORT_EMAIL}`} className={`${link} break-all`}>{SUPPORT_EMAIL}</a>
        <ClipboardButton size="sm" value={SUPPORT_EMAIL}>Copy</ClipboardButton>
      </div>
      <p className="m-0 text-fg-muted">
        First time here? The <Link href="/getting-started" className={link}>install guide</Link> covers the usual snags. Found a bug?{" "}
        <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer" className={link}>Open an issue on GitHub<span className="sr-only"> (opens in a new tab)</span></a>.
      </p>
    </GuideSection>
  </GuidePage>
);

export default SupportPage;
