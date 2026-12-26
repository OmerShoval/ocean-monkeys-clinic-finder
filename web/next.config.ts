import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Each of these pages is one hand-made file in public.
  async rewrites() {
    return [
      { source: "/saladita", destination: "/saladita/index.html" },
      { source: "/coaching", destination: "/coaching/index.html" },
      { source: "/coaching/short", destination: "/coaching/short/index.html" },
    ];
  },
};

export default nextConfig;
