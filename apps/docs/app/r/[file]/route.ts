import { shadcnIndex, shadcnItem, shadcnSlugs } from "@/lib/shadcn";

/** The shadcn registry: `npx shadcn@latest add https://yay-kit.vercel.app/r/button.json`. */
export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = async () => ["registry", ...(await shadcnSlugs())].map((name) => ({ file: `${name}.json` }));

export const GET = async (_: Request, { params }: { params: Promise<{ file: string }> }) => {
  const name = (await params).file.replace(/\.json$/, "");
  const body = name === "registry" ? await shadcnIndex() : await shadcnItem(name);
  return body ? Response.json(body) : new Response("Not found", { status: 404 });
};
