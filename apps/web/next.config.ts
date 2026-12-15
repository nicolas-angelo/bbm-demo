import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["sonly-nonvisional-mckenna.ngrok-free.dev"],
  transpilePackages: ["@repo/shared"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
