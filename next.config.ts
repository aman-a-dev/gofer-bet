import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // next.config.ts / next.config.js
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      // or "placehold.co", or your CDN hostname
    ],
  },
};

export default nextConfig;
