import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["sonly-nonvisional-mckenna.ngrok-free.dev"],
  transpilePackages: ["@bbm/tracker"],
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
