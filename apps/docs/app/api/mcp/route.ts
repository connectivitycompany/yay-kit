import { handleMcpRequest } from "@yaykit/mcp/http";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let cached: Promise<unknown> | null = null;
let cachedAt = 0;
const TTL = process.env.NODE_ENV === "production" ? 5 * 60_000 : 0;
const registry = (origin: string) => {
  if (Date.now() - cachedAt > TTL) cached = null;
  if (!cached) cachedAt = Date.now();
  cached ??= fetch(new URL("/registry.json", origin), { headers: { accept: "application/json" } }).then((r) => {
    if (!r.ok) throw new Error(`registry.json answered ${r.status}`);
    return r.json();
  });
  cached.catch(() => (cached = null));
  return cached;
};

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-session-id, mcp-protocol-version, last-event-id",
  "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
};

const handle = async (request: Request) => {
  const origin = new URL(request.url).origin;
  const res = await handleMcpRequest(request, () => registry(origin), SITE_URL);
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(cors)) headers.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
};

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
