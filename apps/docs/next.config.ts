import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

/** The version in a package's own package.json, so the site shows the new one after every release. */
const versionOf = (name: string): string => JSON.parse(readFileSync(join(process.cwd(), "../../packages", name, "package.json"), "utf8")).version;

const nextConfig: NextConfig = {
  transpilePackages: ["@yaykit/ui", "@yaykit/tokens"],
  reactStrictMode: true,
  env: { UI_VERSION: versionOf("ui"), TOKENS_VERSION: versionOf("tokens"), MCP_VERSION: versionOf("mcp") },
  // Next adds fixes for browsers older than the ones Tailwind CSS 4 runs in. Ours keeps the one that's still useful.
  turbopack: { resolveAlias: { "../build/polyfills/polyfill-module": "./lib/browser-fixes.js" } },
  // these pages used to live under /components
  redirects: async () => [
    { source: "/components", destination: "/primitives", permanent: true },
    // the Link in bio template was removed
    { source: "/templates/links", destination: "/templates", permanent: true },
    { source: "/demo/links", destination: "/templates", permanent: true },
    { source: "/components/:path*", destination: "/primitives/:path*", permanent: true },
  ],
  // the live editor's frame is sealed off from the site, so its fonts count as another site's
  headers: async () => [{ source: "/_next/static/media/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }],
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
