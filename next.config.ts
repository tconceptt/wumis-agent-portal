import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Explicitly set the project root to avoid multi-lockfile root inference
    root: "/Users/t/Developer/personal/wumis-portal",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "tailwindui.com",
        pathname: "/img/logos/**",
      },
    ],
  },
};

export default nextConfig;
