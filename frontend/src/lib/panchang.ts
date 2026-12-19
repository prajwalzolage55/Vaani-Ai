export type CalendarSystemType = "purnimanta" | "amanta";

export interface PanchangCity {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  elevation: number;
  timezoneOffset: number; // minutes east of UTC (e.g., +330 for IST)
  tzLabel: string;
}

export const PANCHANG_CITIES: PanchangCity[] = [
  { id: "varanasi", name: "Varanasi (Kāśī)", region: "Uttar Pradesh, IN", lat: 25.3176, lng: 82.9739, elevation: 80, timezoneOffset: 330, tzLabel: "IST" },
  { id: "delhi", name: "New Delhi", region: "Delhi, IN", lat: 28.6139, lng: 77.209, elevation: 216, timezoneOffset: 330, tzLabel: "IST" },
  { id: "ujjain", name: "Ujjain", region: "Madhya Pradesh, IN", lat: 23.1765, lng: 75.7885, elevation: 491, timezoneOffset: 330, tzLabel: "IST" },
  { id: "mumbai", name: "Mumbai", region: "Maharashtra, IN", lat: 19.076, lng: 72.8777, elevation: 14, timezoneOffset: 330, tzLabel: "IST" },
  { id: "pune", name: "Pune", region: "Maharashtra, IN", lat: 18.5204, lng: 73.8567, elevation: 560, timezoneOffset: 330, tzLabel: "IST" },
  { id: "bengaluru", name: "Bengaluru", region: "Karnataka, IN", lat: 12.9716, lng: 77.5946, elevation: 920, timezoneOffset: 330, tzLabel: "IST" },
  { id: "chennai", name: "Chennai", region: "Tamil Nadu, IN", lat: 13.0827, lng: 80.2707, elevation: 6, timezoneOffset: 330, tzLabel: "IST" },
  { id: "kolkata", name: "Kolkata", region: "West Bengal, IN", lat: 22.5726, lng: 88.3639, elevation: 9, timezoneOffset: 330, tzLabel: "IST" },
  { id: "london", name: "London", region: "United Kingdom", lat: 51.5074, lng: -0.1278, elevation: 11, timezoneOffset: 0, tzLabel: "GMT" },
  { id: "newyork", name: "New York", region: "United States", lat: 40.7128, lng: -74.006, elevation: 10, timezoneOffset: -300, tzLabel: "EST" },
];

export interface SanskritTerm {
  deva: string;
  iast: string;
}

export const VARA_SANSKRIT: SanskritTerm[] = [
  { deva: "रविवासरः", iast: "Ravivāsaraḥ (Sunday)" },
  { deva: "सोमवासरः", iast: "Somavāsaraḥ (Monday)" },
  { deva: "मङ्गलवासरः", iast: "Maṅgalavāsaraḥ (Tuesday)" },
  { deva: "बुधवासरः", iast: "Budhavāsaraḥ (Wednesday)" },
  { deva: "गुरुवासरः", iast: "Guruvāsaraḥ (Thursday)" },
  { deva: "शुक्रवासरः", iast: "Śukravāsaraḥ (Friday)" },
  { deva: "शनिवासरः", iast: "Śanivāsaraḥ (Saturday)" },
];

export const TITHI_DEVA: Record<string, string> = {
  Prathama: "प्रतिपदा",
  Dwitiya: "द्वितीया",
  Tritiya: "तृतीया",
  Chaturthi: "चतुर्थी",
  Panchami: "पञ्चमी",
  Shashthi: "षष्ठी",
  Saptami: "सप्तमी",
  Ashtami: "अष्टमी",
  Navami: "नवमी",
  Dashami: "दशमी",
  Ekadashi: "एकादशी",
  Dwadashi: "द्वादशी",
  Trayodashi: "त्रयोदशी",
  Chaturdashi: "चतुर्दशी",
  Purnima: "पूर्णिमा",
  Amavasya: "अमावस्या",
};

export const NAKSHATRA_DEVA: string[] = [
  "अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशीर्षा", "आर्द्रा",
  "पुनर्वसुः", "पुष्यः", "आश्लेषा", "मघा", "पूर्वफल्गुनी", "उत्तरफल्गुनी",
  "हस्तः", "चित्रा", "स्वाती", "विशाखा", "अनुराधा", "ज्येष्ठा",
  "मूलम्", "पूर्वाषाढा", "उत्तराषाढा", "श्रवणः", "धनिष्ठा", "शतभिषा",
  "पूर्वभाद्रपदा", "उत्तरभाद्रपदा", "रेवती",
];

export const YOGA_DEVA: string[] = [
  "विष्कम्भः", "प्रीतिः", "आयुष्मान्", "सौभाग्यः", "शोभनः", "अतिगण्डः",
  "सुकर्मा", "धृतिः", "शूलः", "गण्डः", "वृद्धिः", "ध्रुवः",
  "व्याघातः", "हर्षणः", "वज्रम्", "सिद्धिः", "व्यतीपातः", "वरीयान्",
  "परिघः", "शिवः", "सिद्धः", "साध्यः", "शुभः", "शुक्लः",
  "ब्रह्म", "ऐन्द्रः", "वैधृतिः",
];

export const KARANA_DEVA: Record<string, string> = {
  Bava: "बवः",
  Balava: "बालवः",
  Kaulava: "कौलवः",
  Taitila: "तैतिलः",
  Garaja: "गरः",
  Gara: "गरः",
  Vanija: "वणिज्",
  Vishti: "विष्टिः (भद्रा)",
  Bhadra: "विष्टिः (भद्रा)",
  Shakuni: "शकुनिः",
  Chatushpada: "चतुष्पाद्",
  Naga: "नागः",
  Kimstughna: "किंस्तुघ्नः",
};

export const MASA_DEVA: Record<string, string> = {
  Chaitra: "चैत्रः",
  Vaishakha: "वैशाखः",
  Jyeshtha: "ज्येष्ठः",
  Ashadha: "आषाढः",
  Shravana: "श्रावणः",
  Bhadrapada: "भाद्रपदः",
  Ashwina: "आश्विनः",
  Kartika: "कार्तिकः",
  Margashirsha: "मार्गशीर्षः",
  Pausha: "पौषः",
  Magha: "माघः",
  Phalguna: "फाल्गुनः",
};

export const RITU_DEVA: Record<string, string> = {
  Vasant: "Vasanta · Spring",
  Vasanta: "Vasanta · Spring",
  Grishma: "Grishma · Summer",
  Varsha: "Varsha · Monsoon",
  Sharad: "Sharad · Autumn",
  Hemant: "Hemanta · Pre-Winter",
  Hemanta: "Hemanta · Pre-Winter",
  Shishir: "Shishira · Winter",
  Shishira: "Shishira · Winter",
};

export const RASHI_DEVA: Record<string, string> = {
  Mesha: "Mesha · Aries",
  Vrishabha: "Vrishabha · Taurus",
  Mithuna: "Mithuna · Gemini",
  Karka: "Karka · Cancer",
  Karkata: "Karka · Cancer",
  Simha: "Simha · Leo",
  Kanya: "Kanya · Virgo",
  Tula: "Tula · Libra",
  Vrishchika: "Vrishchika · Scorpio",
  Dhanu: "Dhanu · Sagittarius",
  Makara: "Makara · Capricorn",
  Kumbha: "Kumbha · Aquarius",
  Meena: "Meena · Pisces",
};

export interface PanchangFestivalItem {
  name: string;
  category: string;
  description?: string;
}

export interface DayPanchangDetail {
  day: number;
  month: number; // 0-11
  year: number;
  dateKey: string;
  weekday: number; // 0-6
  tithiIndex: number; // 0-29
  tithiName: string;
  tithiDeva: string;
  paksha: "Shukla" | "Krishna";
  pakshaDeva: string;
  isPurnima: boolean;
  isAmavasya: boolean;
  isEkadashi: boolean;
  masaName: string;
  masaDeva: string;
  isAdhikaMasa: boolean;
  festivals: PanchangFestivalItem[];
  varaDeva: string;
  varaRoman: string;
  nakshatraName: string;
  nakshatraDeva: string;
  nakshatraPada: number;
  yogaName: string;
  yogaDeva: string;
  karanaName: string;
  karanaDeva: string;
  samvatVikram: number;
  samvatShaka: number;
  samvatsara: string;
  rituLabel: string;
  ayanaDeva: string;
  moonRashiLabel: string;
  sunRashiLabel: string;
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  tithiEnd: string;
  nakshatraEnd: string;
  yogaEnd: string;
  rahuKalam: string;
  yamaganda: string;
  abhijitMuhurta: string;
  brahmaMuhurta: string;
  speakSummaryDeva: string;
}
