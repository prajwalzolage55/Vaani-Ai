import type { NextConfig } from "next";

// Client-first Firebase Auth + FastAPI architecture does not use React Server Component
// Cache Components / Partial Prefetching; keeping them off prevents false
// `instant-unrendered-segment` errors across client auth-guarded workspace routes.
// Keep panchangam-js & astronomy-engine external on the server so Node loads
// a single native CJS Observer constructor cleanly without fs browser bundling errors.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: data: https:",
  "connect-src 'self' https: http://127.0.0.1:8000 http://localhost:8000",
  "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://archive.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  serverExternalPackages: ["@ishubhamx/panchangam-js", "astronomy-engine"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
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
