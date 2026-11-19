import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NOTE: `cacheComponents` (Next 16's cached-by-default mode) is off for now.
  // Turning it on requires every route to either wrap dynamic data in
  // <Suspense> or mark queries with "use cache". Worth adopting as a
  // performance pass once the screens have settled - see docs/ROADMAP.md.
  cacheComponents: false,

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
