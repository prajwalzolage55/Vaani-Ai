import { NextRequest, NextResponse } from "next/server";
import {
  getPanchangam,
  Observer,
  tithiNames,
  yogaNames,
  masaNames,
} from "@ishubhamx/panchangam-js";
import {
  KARANA_DEVA,
  MASA_DEVA,
  PANCHANG_CITIES,
  RITU_DEVA,
  TITHI_DEVA,
  VARA_SANSKRIT,
  YOGA_DEVA,
} from "@/lib/panchang";
import {
  inferNaamRashi,
  NAKSHATRA_JYOTISH,
  RASHI_JYOTISH,
  type JanmaPanchangResult,
} from "@/lib/jyotish";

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
        { success: false, error: "Too many requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const rawDate = (searchParams.get("date") || "").trim();
    const rawTime = (searchParams.get("time") || "12:00").trim();
    const unknownTime = searchParams.get("unknownTime") === "true";
    const cityId = (searchParams.get("city") || "mumbai").trim().toLowerCase();
    const rawName = (searchParams.get("name") || "").trim().slice(0, 80);
    const rawGender = (searchParams.get("gender") || "").trim().toLowerCase();
    const genderMap: Record<string, string> = {
      male: "Male",
      female: "Female",
      other: "Other",
    };
    const gender = genderMap[rawGender] || "";

    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate);
    if (!dateMatch) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid birth date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);

    if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
      return NextResponse.json(
        { success: false, error: "Birth date must be between 1900 and 2100." },
        { status: 400 }
      );
    }

    const checkDate = new Date(Date.UTC(year, month - 1, day));
    if (
      checkDate.getUTCFullYear() !== year ||
      checkDate.getUTCMonth() !== month - 1 ||
      checkDate.getUTCDate() !== day
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid calendar date." },
        { status: 400 }
      );
    }

    let hour = 12;
    let minute = 0;
    const hasExactTime = !unknownTime && /^(\d{2}):(\d{2})$/.test(rawTime);

    if (!unknownTime) {
      const timeMatch = /^(\d{2}):(\d{2})$/.exec(rawTime);
      if (!timeMatch) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid birth time (HH:MM) or check 'I don't know exact time'." },
          { status: 400 }
        );
      }
      hour = Number(timeMatch[1]);
      minute = Number(timeMatch[2]);
      if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
        return NextResponse.json(
          { success: false, error: "Birth time must be between 00:00 and 23:59." },
          { status: 400 }
        );
      }
    }

    const city = PANCHANG_CITIES.find((c) => c.id === cityId) || PANCHANG_CITIES[3] || PANCHANG_CITIES[0];

    // Convert city local date+time to exact UTC instant
    const localAsUtcMs = Date.UTC(year, month - 1, day, hour, minute, 0);
    const birthUtc = new Date(localAsUtcMs - city.timezoneOffset * 60_000);
    const observer = new Observer(city.lat, city.lng, city.elevation);

    const p = getPanchangam(birthUtc, observer, {
      timezoneOffset: city.timezoneOffset,
    });

    const moonRashiIdx = Math.max(0, Math.min(11, p.moonRashi?.index ?? 0));
    const sunRashiIdx = Math.max(0, Math.min(11, p.sunRashi?.index ?? 0));
    const moonRashi = RASHI_JYOTISH[moonRashiIdx];
    const sunRashi = RASHI_JYOTISH[sunRashiIdx];

    const nakIdx = Math.max(0, Math.min(26, p.nakshatra ?? 0));
    const pada = Math.max(1, Math.min(4, p.nakshatraPada ?? 1));
    const nak = NAKSHATRA_JYOTISH[nakIdx];

    const tithiIdx = Math.max(0, Math.min(29, p.tithi ?? 0));
    const tithiName = tithiNames[tithiIdx] || "Prathama";
    const tithiDeva = TITHI_DEVA[tithiName] || tithiName;
    const paksha = tithiIdx < 15 ? "Shukla" : "Krishna";
    const pakshaDeva = paksha === "Shukla" ? "शुक्लपक्षः" : "कृष्णपक्षः";

    const varaMeta = VARA_SANSKRIT[p.vara] || VARA_SANSKRIT[0];
    const yogaIdx = Math.max(0, Math.min(26, p.yoga ?? 0));
    const yogaName = yogaNames[yogaIdx] || "Vishkambha";
    const yogaDeva = YOGA_DEVA[yogaIdx] || yogaName;
    const karanaName = p.karana || "Bava";
    const karanaDeva = KARANA_DEVA[karanaName] || karanaName;
    const masaName = p.masa?.name || masaNames[p.masa?.index ?? 0] || "Chaitra";
    const masaDeva = MASA_DEVA[masaName] || masaName;
    const rituLabel = RITU_DEVA[p.ritu || "Vasanta"] || p.ritu || "Vasanta";
    const ayana = p.ayana?.toLowerCase().includes("uttar") ? "Uttarayana" : "Dakshinayana";

    // Ascendant (Lagna) changes every ~2 hours, so only compute when exact birth time is known
    let lagna: JanmaPanchangResult["lagna"] = null;
    if (hasExactTime && typeof p.udayaLagna === "number" && Number.isFinite(p.udayaLagna)) {
      const norm = ((p.udayaLagna % 360) + 360) % 360;
      const lagnaIdx = Math.floor(norm / 30);
      lagna = {
        rashi: RASHI_JYOTISH[Math.max(0, Math.min(11, lagnaIdx))],
        degrees: Number((norm % 30).toFixed(1)),
      };
    }

    const vimshottariStart = p.vimshottariDasha?.currentMahadasha?.planet
      ? {
          planet: p.vimshottariDasha.currentMahadasha.planet,
          balance: (p.vimshottariDasha.dashaBalance || "").replace(/\s+d\b/, "d"),
        }
      : null;

    const naamRashi = rawName ? inferNaamRashi(rawName) : null;
    const naamMatchesJanma = naamRashi ? naamRashi.rashi.index === moonRashi.index : null;

    const result: JanmaPanchangResult = {
      input: {
        name: rawName,
        gender,
        date: rawDate,
        time: hasExactTime ? rawTime : "12:00 (estimated noon)",
        hasExactTime,
        cityId: city.id,
        cityName: city.name,
        tzLabel: city.tzLabel,
      },
      moonRashi,
      sunRashi,
      lagna,
      nakshatra: {
        index: nak.index,
        name: nak.name,
        deva: nak.deva,
        pada,
        lord: nak.lord,
        gana: nak.gana,
        nadi: nak.nadi,
        yoni: nak.yoni,
        deity: nak.deity,
        symbol: nak.symbol,
        recommendedSyllable: nak.padas[pada - 1],
        recommendedSyllableDeva: nak.padasDeva[pada - 1],
        allPadas: nak.padas,
      },
      panchang: {
        tithi: tithiName,
        tithiDeva,
        paksha,
        pakshaDeva,
        varaDeva: varaMeta.deva,
        varaRoman: varaMeta.iast,
        yoga: yogaName,
        yogaDeva,
        karana: karanaName,
        karanaDeva,
        masa: masaName,
        masaDeva,
        ritu: rituLabel,
        ayana,
        samvatVikram: p.samvat?.vikram || year + 57,
        samvatShaka: p.samvat?.shaka || year - 78,
        samvatsara: p.samvat?.samvatsara || "Prabhava",
        ayanamsaDegrees: Number((p.ayanamsa ?? 0).toFixed(2)),
      },
      vimshottariStart,
      naamRashi,
      naamMatchesJanma,
      kulGotraNote:
        "Kul (Kuldevi / Kuldevta) and Gotra come strictly from family lineage and ancestral tradition. They cannot be calculated from a birth date, time, or name by any astronomical software or AI.",
      exactTimeNote: hasExactTime
        ? null
        : "Calculated at 12:00 PM local time because exact birth time was not provided. If the Moon changed Nakshatra or Rashi on your birth date, your true sign may differ by one step. Lagna (Ascendant) is hidden because it changes every ~2 hours.",
    };

    return NextResponse.json(
      { success: true, data: result },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to calculate Janma Panchang." },
      { status: 500 }
    );
  }
}
