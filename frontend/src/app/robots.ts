import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://vaani-ai-blue.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/alphabet", "/learn", "/panchang", "/scriptures", "/privacy", "/terms"],
        disallow: ["/admin", "/dashboard", "/practice", "/free", "/translator", "/profile", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
