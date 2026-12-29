import { allEntries } from "@/lib/catalog";
import { sandboxes } from "@/lib/sandbox-source";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => allEntries.filter((e) => e.status === "ready").map((e) => ({ slug: `${e.slug}.json` }));

/** The runnable files of one primitive's previews, for the "Open in StackBlitz" buttons. */
export const GET = async (_: Request, { params }: { params: Promise<{ slug: string }> }) => {
  const slug = (await params).slug.replace(/\.json$/, "");
  return Response.json((await sandboxes())[slug] ?? {});
};
