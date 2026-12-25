export interface NakshatraJyotishInfo {
  index: number;
  name: string;
  deva: string;
  lord: string;
  gana: "Deva" | "Manushya" | "Rakshasa";
  nadi: "Adi (Vata)" | "Madhya (Pitta)" | "Antya (Kapha)";
  yoni: string;
  deity: string;
  symbol: string;
  /** Four traditional Avakahada naming syllables (Pada 1–4) */
  padas: [string, string, string, string];
  /** Devanagari naming syllables (Pada 1–4) */
  padasDeva: [string, string, string, string];
}

export interface RashiJyotishInfo {
  index: number;
  sanskrit: string;
  english: string;
  deva: string;
  lord: string;
  varna: "Brahmin" | "Kshatriya" | "Vaishya" | "Shudra";
  vashya: "Chatushpada" | "Manava" | "Jalachara" | "Vanachara" | "Keeta";
  tatva: "Agni (Fire)" | "Prithvi (Earth)" | "Vayu (Air)" | "Jala (Water)";
  symbol: string;
}

/**
 * Classical Avakahada Chakra table for all 27 Nakshatras (0 = Ashwini ... 26 = Revati).
 * Matches @ishubhamx/panchangam-js nakshatra indexing.
 */
export const NAKSHATRA_JYOTISH: NakshatraJyotishInfo[] = [
  { index: 0, name: "Ashwini", deva: "अश्विनी", lord: "Ketu", gana: "Deva", nadi: "Adi (Vata)", yoni: "Ashwa (Horse)", deity: "Ashwini Kumaras", symbol: "Horse's Head", padas: ["Chu", "Che", "Cho", "La"], padasDeva: ["चू", "चे", "चो", "ला"] },
  { index: 1, name: "Bharani", deva: "भरणी", lord: "Venus (Shukra)", gana: "Manushya", nadi: "Madhya (Pitta)", yoni: "Gaja (Elephant)", deity: "Yama", symbol: "Yoni", padas: ["Li", "Lu", "Le", "Lo"], padasDeva: ["ली", "लू", "ले", "लो"] },
  { index: 2, name: "Krittika", deva: "कृत्तिका", lord: "Sun (Surya)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoni: "Mesha (Ram)", deity: "Agni", symbol: "Razor / Flame", padas: ["A", "I", "U", "E"], padasDeva: ["अ", "इ", "उ", "ए"] },
  { index: 3, name: "Rohini", deva: "रोहिणी", lord: "Moon (Chandra)", gana: "Manushya", nadi: "Antya (Kapha)", yoni: "Sarpa (Serpent)", deity: "Brahma / Prajapati", symbol: "Chariot", padas: ["O", "Va", "Vi", "Vu"], padasDeva: ["ओ", "वा", "वी", "वु"] },
  { index: 4, name: "Mrigashira", deva: "मृगशीर्षा", lord: "Mars (Mangala)", gana: "Deva", nadi: "Madhya (Pitta)", yoni: "Sarpa (Serpent)", deity: "Soma", symbol: "Deer's Head", padas: ["Ve", "Vo", "Ka", "Ki"], padasDeva: ["वे", "वो", "का", "की"] },
  { index: 5, name: "Ardra", deva: "आर्द्रा", lord: "Rahu", gana: "Manushya", nadi: "Adi (Vata)", yoni: "Shwana (Dog)", deity: "Rudra", symbol: "Teardrop / Diamond", padas: ["Ku", "Gha", "Nga", "Chha"], padasDeva: ["कु", "घ", "ङ", "छ"] },
  { index: 6, name: "Punarvasu", deva: "पुनर्वसुः", lord: "Jupiter (Guru)", gana: "Deva", nadi: "Adi (Vata)", yoni: "Marjara (Cat)", deity: "Aditi", symbol: "Bow & Quiver", padas: ["Ke", "Ko", "Ha", "Hi"], padasDeva: ["के", "को", "हा", "ही"] },
  { index: 7, name: "Pushya", deva: "पुष्यः", lord: "Saturn (Shani)", gana: "Deva", nadi: "Madhya (Pitta)", yoni: "Mesha (Ram)", deity: "Brihaspati", symbol: "Lotus / Udder", padas: ["Hu", "He", "Ho", "Da"], padasDeva: ["हु", "हे", "हो", "डा"] },
  { index: 8, name: "Ashlesha", deva: "आश्लेषा", lord: "Mercury (Budha)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoni: "Marjara (Cat)", deity: "Nagas (Sarpas)", symbol: "Coiled Serpent", padas: ["Di", "Du", "De", "Do"], padasDeva: ["डी", "डू", "डे", "डो"] },
  { index: 9, name: "Magha", deva: "मघा", lord: "Ketu", gana: "Rakshasa", nadi: "Antya (Kapha)", yoni: "Mushaka (Rat)", deity: "Pitris", symbol: "Royal Throne", padas: ["Ma", "Mi", "Mu", "Me"], padasDeva: ["मा", "मी", "मू", "मे"] },
  { index: 10, name: "Purva Phalguni", deva: "पूर्वफल्गुनी", lord: "Venus (Shukra)", gana: "Manushya", nadi: "Madhya (Pitta)", yoni: "Mushaka (Rat)", deity: "Bhaga", symbol: "Front Legs of Bed", padas: ["Mo", "Ta", "Ti", "Tu"], padasDeva: ["मो", "टा", "टी", "टू"] },
  { index: 11, name: "Uttara Phalguni", deva: "उत्तरफल्गुनी", lord: "Sun (Surya)", gana: "Manushya", nadi: "Adi (Vata)", yoni: "Gau (Cow)", deity: "Aryaman", symbol: "Back Legs of Bed", padas: ["Te", "To", "Pa", "Pi"], padasDeva: ["टे", "टो", "पा", "पी"] },
  { index: 12, name: "Hasta", deva: "हस्तः", lord: "Moon (Chandra)", gana: "Deva", nadi: "Adi (Vata)", yoni: "Mahisha (Buffalo)", deity: "Savitri", symbol: "Open Hand", padas: ["Pu", "Sha", "Na", "Tha"], padasDeva: ["पू", "ष", "ण", "ठ"] },
  { index: 13, name: "Chitra", deva: "चित्रा", lord: "Mars (Mangala)", gana: "Rakshasa", nadi: "Madhya (Pitta)", yoni: "Vyaghra (Tiger)", deity: "Vishvakarma", symbol: "Bright Jewel", padas: ["Pe", "Po", "Ra", "Ri"], padasDeva: ["पे", "पो", "रा", "री"] },
  { index: 14, name: "Swati", deva: "स्वाती", lord: "Rahu", gana: "Deva", nadi: "Antya (Kapha)", yoni: "Mahisha (Buffalo)", deity: "Vayu", symbol: "Coral / Shoot", padas: ["Ru", "Re", "Ro", "Ta"], padasDeva: ["रू", "रे", "रो", "ता"] },
  { index: 15, name: "Vishakha", deva: "विशाखा", lord: "Jupiter (Guru)", gana: "Rakshasa", nadi: "Antya (Kapha)", yoni: "Vyaghra (Tiger)", deity: "Indra-Agni", symbol: "Triumphal Arch", padas: ["Ti", "Tu", "Te", "To"], padasDeva: ["ती", "तू", "ते", "तो"] },
  { index: 16, name: "Anuradha", deva: "अनुराधा", lord: "Saturn (Shani)", gana: "Deva", nadi: "Madhya (Pitta)", yoni: "Mriga (Deer)", deity: "Mitra", symbol: "Lotus Flower", padas: ["Na", "Ni", "Nu", "Ne"], padasDeva: ["ना", "नी", "नू", "ने"] },
  { index: 17, name: "Jyeshtha", deva: "ज्येष्ठा", lord: "Mercury (Budha)", gana: "Rakshasa", nadi: "Adi (Vata)", yoni: "Mriga (Deer)", deity: "Indra", symbol: "Earring / Talisman", padas: ["No", "Ya", "Yi", "Yu"], padasDeva: ["नो", "या", "यी", "यू"] },
  { index: 18, name: "Mula", deva: "मूलम्", lord: "Ketu", gana: "Rakshasa", nadi: "Adi (Vata)", yoni: "Shwana (Dog)", deity: "Nirriti", symbol: "Bunch of Roots", padas: ["Ye", "Yo", "Bha", "Bhi"], padasDeva: ["ये", "यो", "भा", "भी"] },
  { index: 19, name: "Purva Ashadha", deva: "पूर्वाषाढा", lord: "Venus (Shukra)", gana: "Manushya", nadi: "Madhya (Pitta)", yoni: "Vanara (Monkey)", deity: "Apas", symbol: "Elephant Tusk / Fan", padas: ["Bhu", "Dha", "Pha", "Dha"], padasDeva: ["भू", "ध", "फा", "ढ"] },
  { index: 20, name: "Uttara Ashadha", deva: "उत्तराषाढा", lord: "Sun (Surya)", gana: "Manushya", nadi: "Antya (Kapha)", yoni: "Nakula (Mongoose)", deity: "Vishvedevas", symbol: "Planks of Bed", padas: ["Bhe", "Bho", "Ja", "Ji"], padasDeva: ["भे", "भो", "जा", "जी"] },
  { index: 21, name: "Shravana", deva: "श्रवणः", lord: "Moon (Chandra)", gana: "Deva", nadi: "Antya (Kapha)", yoni: "Vanara (Monkey)", deity: "Vishnu", symbol: "Ear / Three Footprints", padas: ["Khi", "Khu", "Khe", "Kho"], padasDeva: ["खी", "खू", "खे", "खो"] },
  { index: 22, name: "Dhanishta", deva: "धनिष्ठा", lord: "Mars (Mangala)", gana: "Rakshasa", nadi: "Madhya (Pitta)", yoni: "Simha (Lion)", deity: "Eight Vasus", symbol: "Drum (Mridanga)", padas: ["Ga", "Gi", "Gu", "Ge"], padasDeva: ["गा", "गी", "गू", "गे"] },
  { index: 23, name: "Shatabhisha", deva: "शतभिषा", lord: "Rahu", gana: "Rakshasa", nadi: "Adi (Vata)", yoni: "Ashwa (Horse)", deity: "Varuna", symbol: "Empty Circle", padas: ["Go", "Sa", "Si", "Su"], padasDeva: ["गो", "सा", "सी", "सू"] },
  { index: 24, name: "Purva Bhadrapada", deva: "पूर्वभाद्रपदा", lord: "Jupiter (Guru)", gana: "Manushya", nadi: "Adi (Vata)", yoni: "Simha (Lion)", deity: "Aja Ekapada", symbol: "Sword / Two-faced Man", padas: ["Se", "So", "Da", "Di"], padasDeva: ["से", "सो", "दा", "दी"] },
  { index: 25, name: "Uttara Bhadrapada", deva: "उत्तरभाद्रपदा", lord: "Saturn (Shani)", gana: "Manushya", nadi: "Madhya (Pitta)", yoni: "Gau (Cow)", deity: "Ahir Budhnya", symbol: "Twins / Back of Bed", padas: ["Du", "Tha", "Jha", "Na"], padasDeva: ["दू", "थ", "झ", "ञ"] },
  { index: 26, name: "Revati", deva: "रेवती", lord: "Mercury (Budha)", gana: "Deva", nadi: "Antya (Kapha)", yoni: "Gaja (Elephant)", deity: "Pushan", symbol: "Pair of Fish", padas: ["De", "Do", "Cha", "Chi"], padasDeva: ["दे", "दो", "चा", "ची"] },
];

/**
 * Classical 12 Rashis (0 = Mesha/Aries ... 11 = Meena/Pisces).
 * Matches @ishubhamx/panchangam-js moonRashi.index / sunRashi.index.
 */
export const RASHI_JYOTISH: RashiJyotishInfo[] = [
  { index: 0, sanskrit: "Mesha", english: "Aries", deva: "मेषः", lord: "Mars (Mangala)", varna: "Kshatriya", vashya: "Chatushpada", tatva: "Agni (Fire)", symbol: "Ram" },
  { index: 1, sanskrit: "Vrishabha", english: "Taurus", deva: "वृषभः", lord: "Venus (Shukra)", varna: "Vaishya", vashya: "Chatushpada", tatva: "Prithvi (Earth)", symbol: "Bull" },
  { index: 2, sanskrit: "Mithuna", english: "Gemini", deva: "मिथुनम्", lord: "Mercury (Budha)", varna: "Shudra", vashya: "Manava", tatva: "Vayu (Air)", symbol: "Twins" },
  { index: 3, sanskrit: "Karka", english: "Cancer", deva: "कर्कः", lord: "Moon (Chandra)", varna: "Brahmin", vashya: "Jalachara", tatva: "Jala (Water)", symbol: "Crab" },
  { index: 4, sanskrit: "Simha", english: "Leo", deva: "सिंहः", lord: "Sun (Surya)", varna: "Kshatriya", vashya: "Vanachara", tatva: "Agni (Fire)", symbol: "Lion" },
  { index: 5, sanskrit: "Kanya", english: "Virgo", deva: "कन्या", lord: "Mercury (Budha)", varna: "Vaishya", vashya: "Manava", tatva: "Prithvi (Earth)", symbol: "Maiden" },
  { index: 6, sanskrit: "Tula", english: "Libra", deva: "तुला", lord: "Venus (Shukra)", varna: "Shudra", vashya: "Manava", tatva: "Vayu (Air)", symbol: "Scales" },
  { index: 7, sanskrit: "Vrishchika", english: "Scorpio", deva: "वृश्चिकः", lord: "Mars (Mangala)", varna: "Brahmin", vashya: "Keeta", tatva: "Jala (Water)", symbol: "Scorpion" },
  { index: 8, sanskrit: "Dhanu", english: "Sagittarius", deva: "धनुः", lord: "Jupiter (Guru)", varna: "Kshatriya", vashya: "Manava", tatva: "Agni (Fire)", symbol: "Archer" },
  { index: 9, sanskrit: "Makara", english: "Capricorn", deva: "मकरः", lord: "Saturn (Shani)", varna: "Vaishya", vashya: "Jalachara", tatva: "Prithvi (Earth)", symbol: "Crocodile" },
  { index: 10, sanskrit: "Kumbha", english: "Aquarius", deva: "कुम्भः", lord: "Saturn (Shani)", varna: "Shudra", vashya: "Manava", tatva: "Vayu (Air)", symbol: "Water Bearer" },
  { index: 11, sanskrit: "Meena", english: "Pisces", deva: "मीनः", lord: "Jupiter (Guru)", varna: "Brahmin", vashya: "Jalachara", tatva: "Jala (Water)", symbol: "Two Fish" },
];

/**
 * Longest-prefix-first mapping from common Romanized starting syllables to Rashi index (0-11).
 * Used ONLY for approximate Naam Rashi (name-based fallback), never as a replacement for Janma Rashi.
 */
const NAAM_PREFIX_MAP: Array<[string, number]> = [
  // Multi-char prefixes first so "chh", "kh", "bh", "gh", "dh", "th", "ph", "sh" match accurately
  ["chha", 2], ["chhe", 2], ["chho", 2], ["chh", 2],
  ["chu", 0], ["che", 0], ["cho", 0], ["cha", 11], ["chi", 11],
  ["kha", 9], ["khi", 9], ["khu", 9], ["khe", 9], ["kho", 9], ["kh", 9],
  ["bha", 8], ["bhi", 8], ["bhu", 8], ["bhe", 8], ["bho", 8], ["bh", 8],
  ["gha", 2], ["gh", 2],
  ["dha", 8], ["dhi", 8], ["dhu", 8], ["dhe", 8], ["dho", 8], ["dh", 8],
  ["pha", 8], ["ph", 8],
  ["sha", 10], ["shi", 10], ["shu", 10], ["she", 10], ["sho", 10], ["sh", 10],
  ["tha", 11], ["thi", 11], ["thu", 11], ["the", 11], ["tho", 11], ["th", 11],
  ["jha", 11], ["jh", 11],
  ["ya", 7], ["yi", 7], ["yu", 7], ["ye", 8], ["yo", 8],
  ["ga", 10], ["gi", 10], ["gu", 10], ["ge", 10], ["go", 10],
  ["sa", 10], ["si", 10], ["su", 10], ["se", 10], ["so", 10],
  ["da", 11], ["di", 11], ["du", 11], ["de", 11], ["do", 11],
  ["ja", 9], ["ji", 9], ["ju", 9], ["je", 9], ["jo", 9],
  ["ra", 6], ["ri", 6], ["ru", 6], ["re", 6], ["ro", 6],
  ["ta", 6], ["ti", 6], ["tu", 6], ["te", 6], ["to", 6],
  ["pa", 5], ["pi", 5], ["pu", 5], ["pe", 5], ["po", 5],
  ["na", 7], ["ni", 7], ["nu", 7], ["ne", 7], ["no", 7],
  ["ma", 4], ["mi", 4], ["mu", 4], ["me", 4], ["mo", 4],
  ["ha", 3], ["hi", 3], ["hu", 3], ["he", 3], ["ho", 3],
  ["ka", 2], ["ki", 2], ["ku", 2], ["ke", 2], ["ko", 2],
  ["va", 1], ["vi", 1], ["vu", 1], ["ve", 1], ["vo", 1],
  ["wa", 1], ["wi", 1], ["wu", 1], ["we", 1], ["wo", 1],
  ["la", 0], ["li", 0], ["lu", 0], ["le", 0], ["lo", 0],
  // Single-letter fallbacks
  ["a", 0], ["e", 1], ["i", 0], ["o", 1], ["u", 1],
  ["b", 1], ["c", 2], ["d", 3], ["f", 8], ["g", 10],
  ["h", 3], ["j", 9], ["k", 2], ["l", 0], ["m", 4],
  ["n", 7], ["p", 5], ["q", 2], ["r", 6], ["s", 10],
  ["t", 6], ["v", 1], ["w", 1], ["y", 7], ["z", 9],
];

const DEVA_PREFIX_MAP: Array<[string, number]> = [
  ["चू", 0], ["चे", 0], ["चो", 0], ["ला", 0], ["ली", 0], ["लू", 0], ["ले", 0], ["लो", 0], ["अ", 0], ["आ", 0],
  ["इ", 1], ["ई", 1], ["उ", 1], ["ऊ", 1], ["ए", 1], ["ओ", 1], ["वा", 1], ["वी", 1], ["वु", 1], ["वे", 1], ["वो", 1], ["व", 1],
  ["का", 2], ["की", 2], ["कु", 2], ["के", 2], ["को", 2], ["क", 2], ["घ", 2], ["ङ", 2], ["छ", 2], ["हा", 2],
  ["ही", 3], ["हु", 3], ["हे", 3], ["हो", 3], ["ह", 3], ["ड", 3], ["डी", 3], ["डू", 3], ["डे", 3], ["डो", 3],
  ["मा", 4], ["मी", 4], ["मू", 4], ["मे", 4], ["मो", 4], ["म", 4], ["टा", 4], ["टी", 4], ["टू", 4], ["टे", 4], ["टो", 4], ["ट", 4],
  ["पा", 5], ["पी", 5], ["पू", 5], ["पे", 5], ["पो", 5], ["प", 5], ["ष", 5], ["ण", 5], ["ठ", 5],
  ["रा", 6], ["री", 6], ["रू", 6], ["रे", 6], ["रो", 6], ["र", 6], ["ता", 6], ["ती", 6], ["तू", 6], ["ते", 6], ["तो", 6], ["त", 6],
  ["ना", 7], ["नी", 7], ["नू", 7], ["ने", 7], ["नो", 7], ["न", 7], ["या", 7], ["यी", 7], ["यू", 7], ["य", 7],
  ["ये", 8], ["यो", 8], ["भा", 8], ["भी", 8], ["भू", 8], ["भे", 8], ["भो", 8], ["भ", 8], ["ध", 8], ["फ", 8], ["ढ", 8],
  ["जा", 9], ["जी", 9], ["जू", 9], ["जे", 9], ["जो", 9], ["ज", 9], ["खा", 9], ["खी", 9], ["खू", 9], ["खे", 9], ["खो", 9], ["ख", 9],
  ["गा", 10], ["गी", 10], ["गू", 10], ["गे", 10], ["गो", 10], ["ग", 10], ["सा", 10], ["सी", 10], ["सू", 10], ["से", 10], ["सो", 10], ["स", 10], ["श", 10],
  ["दा", 11], ["दी", 11], ["दू", 11], ["दे", 11], ["दो", 11], ["द", 11], ["थ", 11], ["झ", 11], ["चा", 11], ["ची", 11], ["च", 11],
];

export interface NaamRashiResult {
  rashi: RashiJyotishInfo;
  matchedSyllable: string;
}

/**
 * Infers approximate Naam Rashi (name-based moon sign) from the first sound of a person's name.
 * Returns null if name is empty or does not begin with a recognizable letter.
 */
export function inferNaamRashi(rawName: string): NaamRashiResult | null {
  const cleaned = rawName.trim();
  if (!cleaned) return null;

  // Check Devanagari prefix first
  const firstTwo = cleaned.slice(0, 2);
  for (const [prefix, rashiIdx] of DEVA_PREFIX_MAP) {
    if (cleaned.startsWith(prefix)) {
      return { rashi: RASHI_JYOTISH[rashiIdx], matchedSyllable: prefix };
    }
  }
  if (/^[\u0900-\u097F]/.test(firstTwo)) {
    return null;
  }

  // Romanized fallback (case-insensitive)
  const lower = cleaned.toLowerCase().replace(/[^a-z]/g, "");
  if (!lower) return null;

  for (const [prefix, rashiIdx] of NAAM_PREFIX_MAP) {
    if (lower.startsWith(prefix)) {
      return {
        rashi: RASHI_JYOTISH[rashiIdx],
        matchedSyllable: prefix.charAt(0).toUpperCase() + prefix.slice(1),
      };
    }
  }
  return null;
}

export interface JanmaPanchangResult {
  input: {
    name: string;
    gender: string;
    date: string;
    time: string;
    hasExactTime: boolean;
    cityId: string;
    cityName: string;
    tzLabel: string;
  };
  moonRashi: RashiJyotishInfo;
  sunRashi: RashiJyotishInfo;
  lagna: {
    rashi: RashiJyotishInfo;
    degrees: number;
  } | null;
  nakshatra: {
    index: number;
    name: string;
    deva: string;
    pada: number;
    lord: string;
    gana: string;
    nadi: string;
    yoni: string;
    deity: string;
    symbol: string;
    recommendedSyllable: string;
    recommendedSyllableDeva: string;
    allPadas: [string, string, string, string];
  };
  panchang: {
    tithi: string;
    tithiDeva: string;
    paksha: string;
    pakshaDeva: string;
    varaDeva: string;
    varaRoman: string;
    yoga: string;
    yogaDeva: string;
    karana: string;
    karanaDeva: string;
    masa: string;
    masaDeva: string;
    ritu: string;
    ayana: string;
    samvatVikram: number;
    samvatShaka: number;
    samvatsara: string;
    ayanamsaDegrees: number;
  };
  vimshottariStart: {
    planet: string;
    balance: string;
  } | null;
  naamRashi: NaamRashiResult | null;
  naamMatchesJanma: boolean | null;
  kulGotraNote: string;
  exactTimeNote: string | null;
}
