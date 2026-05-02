import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // react-pdf has Node-only deps (yoga-layout, fontkit) that must NOT be
  // bundled by Turbopack. Same story for the better-sqlite3 native binding.
  serverExternalPackages: [
    "@react-pdf/renderer",
    "better-sqlite3",
    "@prisma/adapter-better-sqlite3",
    "@prisma/client",
  ],
};

export default nextConfig;
