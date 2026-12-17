import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["admin.localhost", "sonly-nonvisional-mckenna.ngrok-free.dev"],
  transpilePackages: ["@repo/shared"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: "media2.dev.to", pathname: "/dynamic/image/**", port: "" }],
  },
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
