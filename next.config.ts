import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pro registry items are read from disk at request time
  outputFileTracingIncludes: {
    "/api/r/[slug]": ["./.registry/pro/**", "./public/r/**"],
  },
  // Free items are static files; anything else at /r/<slug>.json goes to the API
  async rewrites() {
    return [{ source: "/r/:slug.json", destination: "/api/r/:slug" }];
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
