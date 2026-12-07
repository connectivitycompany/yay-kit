import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // workspace packages ship TypeScript source; Next compiles them
  transpilePackages: ["@yaykit/ui", "@yaykit/tokens"],
  reactStrictMode: true,
  experimental: {
    // Put the CSS inside the HTML so the first paint never waits on a stylesheet request.
    inlineCss: true,
  },
};

export default nextConfig;
