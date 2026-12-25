import type { NextConfig } from "next";

// Client-first Firebase Auth + FastAPI architecture does not use React Server Component
// Cache Components / Partial Prefetching; keeping them off prevents false
// `instant-unrendered-segment` errors across client auth-guarded workspace routes.
// Keep panchangam-js & astronomy-engine external on the server so Node loads
// a single native CJS Observer constructor cleanly without fs browser bundling errors.
const nextConfig: NextConfig = {
  serverExternalPackages: ["@ishubhamx/panchangam-js", "astronomy-engine"],
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default nextConfig;
