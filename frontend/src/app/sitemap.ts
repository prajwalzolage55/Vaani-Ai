import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://vaani-ai-blue.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/alphabet", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/learn", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/panchang", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/scriptures", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/bhagavad-gita", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/valmiki-ramayana", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/mahabharata", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/mahabharata-bori", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/108-upanishads", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/4-vedas", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/4-upavedas", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/6-vedangas", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/18-mahapuranas", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/18-upapuranas", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/dharmashastra-niti", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/agamas-stotras", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/scriptures/6-darshanas", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const now = new Date();
  return routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
