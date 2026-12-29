import { emailCatalog } from "@/lib/email-catalog";
import { emailLooks, renderEmail } from "@/lib/emails";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => emailCatalog.flatMap((e) => Object.keys(emailLooks).map((look) => ({ slug: e.slug, look })));

/** The email exactly as it would be sent, for the previews and for copying. */
export const GET = async (_: Request, { params }: { params: Promise<{ slug: string; look: string }> }) => {
  const { slug, look } = await params;
  return new Response(renderEmail(slug, look).html, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });
};
