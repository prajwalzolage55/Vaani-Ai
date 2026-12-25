import { NextRequest, NextResponse } from "next/server";
import { PANCHANG_CITIES, type CalendarSystemType } from "@/lib/panchang";
import { computeMonthPanchangServer } from "@/lib/panchang-server";

const hits = new Map<string, number[]>();
const LIMIT = 60;
const WINDOW_MS = 60 * 1000;

function rateLimited(req: NextRequest): boolean {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function GET(req: NextRequest) {
  try {
    if (rateLimited(req)) {
      return NextResponse.json(
        { success: false, error: "Too many requests." },
        { status: 429 }
      );
    }
    const { searchParams } = new URL(req.url);
    const now = new Date();
    const rawYear = Number(searchParams.get("year") ?? now.getFullYear());
    const rawMonth = Number(searchParams.get("month") ?? now.getMonth());
    const cityId = (searchParams.get("city") || "varanasi").trim().toLowerCase();
    const rawType = (searchParams.get("type") || "purnimanta").trim().toLowerCase();

    if (!Number.isInteger(rawYear) || rawYear < 1900 || rawYear > 2100) {
      return NextResponse.json({ success: false, error: "Invalid year parameter." }, { status: 400 });
    }
    if (!Number.isInteger(rawMonth) || rawMonth < 0 || rawMonth > 11) {
      return NextResponse.json({ success: false, error: "Invalid month parameter." }, { status: 400 });
    }

    const city = PANCHANG_CITIES.find((c) => c.id === cityId) || PANCHANG_CITIES[0];
    const calendarType: CalendarSystemType = rawType === "amanta" ? "amanta" : "purnimanta";

    const days = computeMonthPanchangServer(rawYear, rawMonth, city, calendarType);

    return NextResponse.json(
      {
        success: true,
        year: rawYear,
        month: rawMonth,
        cityId: city.id,
        calendarType,
        days,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to calculate Panchang data." },
      { status: 500 }
    );
  }
}
