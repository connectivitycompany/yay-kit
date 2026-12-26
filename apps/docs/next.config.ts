import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@yaykit/ui", "@yaykit/tokens"],
  reactStrictMode: true,
  // these pages used to live under /components
  redirects: async () => [
    { source: "/components", destination: "/primitives", permanent: true },
    // the Link in bio template was removed
    { source: "/templates/links", destination: "/templates", permanent: true },
    { source: "/demo/links", destination: "/templates", permanent: true },
    { source: "/components/:path*", destination: "/primitives/:path*", permanent: true },
  ],
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
