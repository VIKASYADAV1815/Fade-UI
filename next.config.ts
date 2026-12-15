import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Free items are static files; anything else at /r/<slug>.json goes to the API
  async rewrites() {
    return [{ source: "/r/:slug.json", destination: "/api/r/:slug" }];
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
