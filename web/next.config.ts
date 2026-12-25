import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Saladita page is one hand-made file in public/saladita.
  async rewrites() {
    return [{ source: "/saladita", destination: "/saladita/index.html" }];
  },
};

export default nextConfig;
