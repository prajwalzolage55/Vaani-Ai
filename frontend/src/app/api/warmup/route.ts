import { NextResponse } from "next/server";

const WARMUP_TTL_MS = 10 * 60 * 1000; // 10 minutes shared cooldown per serverless instance
let lastPingAt = 0;

/**
 * Shared backend pre-warmer proxy hosted on Vercel.
 * Prevents millions of visitors from flooding Render:
 * - Vercel Edge caches responses via s-maxage=600 (10 minutes)
 * - In-memory timestamp deduplicates concurrent requests within each instance
 */
export async function GET() {
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
  const now = Date.now();
  let triggered = false;
  let backendOk = false;

  if (now - lastPingAt > WARMUP_TTL_MS) {
    lastPingAt = now;
    triggered = true;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(`${apiUrl}/api/health`, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });
      backendOk = res.ok;
    } catch {
      // Silent: Render may still be booting in the background
    } finally {
      clearTimeout(timeout);
    }
  } else {
    backendOk = true;
  }

  return NextResponse.json(
    { ok: true, triggered, backend_reachable: backendOk },
    {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=300",
      },
    }
  );
}
