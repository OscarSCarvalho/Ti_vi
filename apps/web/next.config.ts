import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  transpilePackages: ["@eu-tivi/shared"],
  // Permite abrir o servidor de desenvolvimento pelo celular na rede local.
  allowedDevOrigins: ["192.168.0.217"],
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
