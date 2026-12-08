import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@yaykit/ui", "@yaykit/tokens"],
  reactStrictMode: true,
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
