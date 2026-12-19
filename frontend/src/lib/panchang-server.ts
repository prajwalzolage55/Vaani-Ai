import {
  getPanchangam,
  Observer,
  tithiNames,
  nakshatraNames,
  yogaNames,
  masaNames,
  type Panchangam,
} from "@ishubhamx/panchangam-js";
import {
  KARANA_DEVA,
  MASA_DEVA,
  NAKSHATRA_DEVA,
  RASHI_DEVA,
  RITU_DEVA,
  TITHI_DEVA,
  VARA_SANSKRIT,
  YOGA_DEVA,
  type CalendarSystemType,
  type DayPanchangDetail,
  type PanchangCity,
} from "./panchang";

function formatTimeInOffset(date: Date | null | undefined, offsetMinutes: number): string {
  if (!date || Number.isNaN(date.getTime())) return "--";
  const shifted = new Date(date.getTime() + offsetMinutes * 60_000);
  const h24 = shifted.getUTCHours();
  const mins = shifted.getUTCMinutes();
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, "0")} ${period}`;
}

function formatRange(start: Date | null | undefined, end: Date | null | undefined, offsetMinutes: number): string {
  if (!start || !end) return "--";
  return `${formatTimeInOffset(start, offsetMinutes)} – ${formatTimeInOffset(end, offsetMinutes)}`;
}

function makeCityMorningDate(year: number, monthZero: number, day: number, offsetMinutes: number): Date {
  const localSixThirtyUtc = Date.UTC(year, monthZero, day, 6, 30, 0);
  return new Date(localSixThirtyUtc - offsetMinutes * 60_000);
}

function toDayDetail(
  year: number,
  monthZero: number,
  day: number,
  p: Panchangam,
  city: PanchangCity
): DayPanchangDetail {
  const tithiIdx = Math.max(0, Math.min(29, p.tithi));
  const tithiEnglish = tithiNames[tithiIdx] || "Prathama";
  const tithiDeva = TITHI_DEVA[tithiEnglish] || tithiEnglish;
  const paksha: "Shukla" | "Krishna" = tithiIdx < 15 ? "Shukla" : "Krishna";
  const pakshaDeva = paksha === "Shukla" ? "शुक्लपक्षः" : "कृष्णपक्षः";
  const masaEnglish = p.masa?.name || masaNames[p.masa?.index ?? 0] || "Chaitra";
  const masaDeva = MASA_DEVA[masaEnglish] || masaEnglish;

  const varaMeta = VARA_SANSKRIT[p.vara] || VARA_SANSKRIT[0];
  const nakIdx = Math.max(0, Math.min(26, p.nakshatra));
  const nakEnglish = nakshatraNames[nakIdx] || "Ashwini";
  const nakDeva = NAKSHATRA_DEVA[nakIdx] || nakEnglish;

  const yogaIdx = Math.max(0, Math.min(26, p.yoga));
  const yogaEnglish = yogaNames[yogaIdx] || "Vishkambha";
  const yogaDeva = YOGA_DEVA[yogaIdx] || yogaEnglish;

  const karanaEnglish = p.karana || "Bava";
  const karanaDeva = KARANA_DEVA[karanaEnglish] || karanaEnglish;

  const off = city.timezoneOffset;
  const rituRaw = p.ritu || "Vasanta";
  const ayanaDeva = p.ayana?.toLowerCase().includes("uttar")
    ? "Uttarayana"
    : "Dakshinayana";

  const moonRashiRaw = p.moonRashi?.name || "Mesha";
  const sunRashiRaw = p.sunRashi?.name || "Mesha";
  const pakshaSpeak = paksha === "Shukla" ? "शुक्लपक्ष" : "कृष्णपक्ष";

  return {
    day,
    month: monthZero,
    year,
    dateKey: `${year}-${String(monthZero + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    weekday: p.vara,
    tithiIndex: tithiIdx,
    tithiName: tithiEnglish,
    tithiDeva,
    paksha,
    pakshaDeva,
    isPurnima: tithiIdx === 14,
    isAmavasya: tithiIdx === 29,
    isEkadashi: tithiIdx === 10 || tithiIdx === 25,
    masaName: masaEnglish,
    masaDeva,
    isAdhikaMasa: Boolean(p.masa?.isAdhika),
    festivals: (p.festivals || []).map((f) => ({
      name: f.name,
      category: f.category,
      description: f.description,
    })),
    varaDeva: varaMeta.deva,
    varaRoman: varaMeta.iast,
    nakshatraName: nakEnglish,
    nakshatraDeva: nakDeva,
    nakshatraPada: p.nakshatraPada || 1,
    yogaName: yogaEnglish,
    yogaDeva,
    karanaName: karanaEnglish,
    karanaDeva,
    samvatVikram: p.samvat?.vikram || year + 57,
    samvatShaka: p.samvat?.shaka || year - 78,
    samvatsara: p.samvat?.samvatsara || "Prabhava",
    rituLabel: RITU_DEVA[rituRaw] || rituRaw,
    ayanaDeva,
    moonRashiLabel: RASHI_DEVA[moonRashiRaw] || moonRashiRaw,
    sunRashiLabel: RASHI_DEVA[sunRashiRaw] || sunRashiRaw,
    sunrise: formatTimeInOffset(p.sunrise, off),
    sunset: formatTimeInOffset(p.sunset, off),
    moonrise: formatTimeInOffset(p.moonrise, off),
    moonset: formatTimeInOffset(p.moonset, off),
    tithiEnd: p.tithiEndTime ? formatTimeInOffset(p.tithiEndTime, off) : "--",
    nakshatraEnd: p.nakshatraEndTime ? formatTimeInOffset(p.nakshatraEndTime, off) : "--",
    yogaEnd: p.yogaEndTime ? formatTimeInOffset(p.yogaEndTime, off) : "--",
    rahuKalam: formatRange(p.rahuKalamStart, p.rahuKalamEnd, off),
    yamaganda: formatRange(p.yamagandaKalam?.start, p.yamagandaKalam?.end, off),
    abhijitMuhurta: formatRange(p.abhijitMuhurta?.start, p.abhijitMuhurta?.end, off),
    brahmaMuhurta: formatRange(p.brahmaMuhurta?.start, p.brahmaMuhurta?.end, off),
    speakSummaryDeva: `${masaDeva} मासे, ${pakshaSpeak}, ${tithiDeva} तिथिः, ${varaMeta.deva}, ${nakDeva} नक्षत्रम्`,
  };
}

const serverMonthCache = new Map<string, DayPanchangDetail[]>();

export function computeMonthPanchangServer(
  year: number,
  monthZero: number,
  city: PanchangCity,
  calendarType: CalendarSystemType
): DayPanchangDetail[] {
  const key = `${year}-${monthZero}-${city.id}-${calendarType}`;
  const cached = serverMonthCache.get(key);
  if (cached) return cached;

  const observer = new Observer(city.lat, city.lng, city.elevation);
  const daysInMonth = new Date(Date.UTC(year, monthZero + 1, 0)).getUTCDate();
  const result: DayPanchangDetail[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const queryDate = makeCityMorningDate(year, monthZero, d, city.timezoneOffset);
    const p = getPanchangam(queryDate, observer, {
      timezoneOffset: city.timezoneOffset,
      calendarType,
    });
    result.push(toDayDetail(year, monthZero, d, p, city));
  }

  if (serverMonthCache.size > 120) {
    serverMonthCache.clear();
  }
  serverMonthCache.set(key, result);
  return result;
}
