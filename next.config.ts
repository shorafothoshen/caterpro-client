import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images: {
    // Modern formats + a day-long optimizer cache: repeat visits
    // reuse the resized image instead of re-fetching ImgBB/Unsplash.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 86400,
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
    ],
  },
  experimental: { agentFeedback: true },
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
};
export default nextConfig;
