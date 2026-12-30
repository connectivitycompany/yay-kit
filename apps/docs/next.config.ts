import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@yaykit/ui", "@yaykit/tokens"],
  reactStrictMode: true,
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
