export interface VarnaItem {
  symbol: string;
  roman: string;
  type: "vowel" | "consonant";
  varga: string;
  sthana: string;
  sthana_name: string;
  matra?: string;
  sutra: string;
  ghosha: boolean;
  mahaprana: boolean;
  tip: string;
}

export interface ShivaSutra {
  num: number;
  sutra: string;
  desc: string;
}

export const VARNAMALA_DATA: VarnaItem[] = [
  // --- SVARA (Vowels - 13 + 2) ---
  { symbol: "अ", roman: "a", type: "vowel", varga: "svara", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Throat)", matra: "१ मात्रा (ह्रस्व)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: false, tip: "Open throat in a relaxed, neutral posture. Unobstructed vocal airflow." },
  { symbol: "आ", roman: "ā", type: "vowel", varga: "svara", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Throat)", matra: "२ मात्रा (दीर्घ)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: false, tip: "Hold throat vowel for two full mātrās with mouth comfortably open." },
  { symbol: "इ", roman: "i", type: "vowel", varga: "svara", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palate)", matra: "१ मात्रा (ह्रस्व)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "Middle of tongue arches gently toward the hard palate." },
  { symbol: "ई", roman: "ī", type: "vowel", varga: "svara", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palate)", matra: "२ मात्रा (दीर्घ)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "High front palatal sound sustained for two full beats." },
  { symbol: "उ", roman: "u", type: "vowel", varga: "svara", sthana: "oshthya", sthana_name: "ओष्ठ्य (Oṣṭhya - Lips)", matra: "१ मात्रा (ह्रस्व)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: false, tip: "Lips rounded forward into a neat circle without dental contact." },
  { symbol: "ऊ", roman: "ū", type: "vowel", varga: "svara", sthana: "oshthya", sthana_name: "ओष्ठ्य (Oṣṭhya - Lips)", matra: "२ मात्रा (दीर्घ)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: false, tip: "Long rounded lip vowel sustained with clear resonance." },
  { symbol: "ऋ", roman: "ṛ", type: "vowel", varga: "svara", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex Roof)", matra: "१ मात्रा (ह्रस्व)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Curl tongue tip lightly toward the palate roof. Uttered as pure vowel, not 'ri'." },
  { symbol: "ॠ", roman: "ṝ", type: "vowel", varga: "svara", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex Roof)", matra: "२ मात्रा (दीर्घ)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Long vocalic retroflex held for two counts with arched tongue tip." },
  { symbol: "ऌ", roman: "ḷ", type: "vowel", varga: "svara", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Teeth)", matra: "१ मात्रा (ह्रस्व)", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: false, tip: "Tongue tip placed near upper teeth; pure vocalic 'l' (not 'li')." },
  { symbol: "ए", roman: "e", type: "vowel", varga: "svara", sthana: "kanthatālavya", sthana_name: "कण्ठतालव्य (Kaṇṭhatālavya - Throat & Palate)", matra: "२ मात्रा (सन्ध्यक्षर)", sutra: "एदैतोः कण्ठतालु", ghosha: true, mahaprana: false, tip: "Diphthong from throat open 'a' transitioning smoothly to palatal 'i'." },
  { symbol: "ऐ", roman: "ai", type: "vowel", varga: "svara", sthana: "kanthatālavya", sthana_name: "कण्ठतालव्य (Kaṇṭhatālavya - Throat & Palate)", matra: "२ मात्रा (सन्ध्यक्षर)", sutra: "एदैतोः कण्ठतालु", ghosha: true, mahaprana: false, tip: "Wide open throat glide upward towards high palate." },
  { symbol: "ओ", roman: "o", type: "vowel", varga: "svara", sthana: "kanthoṣṭhya", sthana_name: "कण्ठोष्ठ्य (Kaṇṭhoṣṭhya - Throat & Lips)", matra: "२ मात्रा (सन्ध्यक्षर)", sutra: "ओदौतोः कण्ठोष्ठम्", ghosha: true, mahaprana: false, tip: "Open throat combined with medium rounded lips (pure long 'o')." },
  { symbol: "औ", roman: "au", type: "vowel", varga: "svara", sthana: "kanthoṣṭhya", sthana_name: "कण्ठोष्ठ्य (Kaṇṭhoṣṭhya - Throat & Lips)", matra: "२ मात्रा (सन्ध्यक्षर)", sutra: "ओदौतोः कण्ठोष्ठम्", ghosha: true, mahaprana: false, tip: "Open throat 'a' gliding forward to fully rounded lips 'u'." },
  { symbol: "अं", roman: "aṃ", type: "vowel", varga: "ayogavaha", sthana: "nasika", sthana_name: "नासिक्य (Nāsikya - Anusvāra)", matra: "१ मात्रा", sutra: "नासिकानुस्वारस्य", ghosha: true, mahaprana: false, tip: "Pure nasal resonance through the nasal cavity following a vowel." },
  { symbol: "अः", roman: "aḥ", type: "vowel", varga: "ayogavaha", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Visarga)", matra: "१/२ मात्रा", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: false, mahaprana: true, tip: "Gentle glottal puff of air echoing the timbre of the preceding vowel." },

  // --- SPARSHA VYAÑJANA (The 25 Class Consonants) ---
  { symbol: "क", roman: "ka", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Velar)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: false, mahaprana: false, tip: "Back of tongue lightly contacts soft palate; unaspirated, crisp stop." },
  { symbol: "ख", roman: "kha", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Velar)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: false, mahaprana: true, tip: "Same place as 'क' but release an energetic warm breath burst." },
  { symbol: "ग", roman: "ga", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Velar)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: false, tip: "Voiced throat stop; vocal cords vibrate with gentle breath." },
  { symbol: "घ", roman: "gha", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Velar)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: true, tip: "Voiced aspirated sound; strong vibration combined with heavy throat breath." },
  { symbol: "ङ", roman: "ṅa", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "कण्ठ्य-नासिक्य (Kaṇṭhya-Nāsikya)", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Nasal stop of Ka-varga. Soft palate lowers while tongue back seals throat." },

  { symbol: "च", roman: "ca", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palatal)", sutra: "इचुयशानां तालु", ghosha: false, mahaprana: false, tip: "Blade of tongue presses flat against hard palate; pure unvoiced palatal." },
  { symbol: "छ", roman: "cha", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palatal)", sutra: "इचुयशानां तालु", ghosha: false, mahaprana: true, tip: "Same contact as 'च' followed by an explosive aspirated breath." },
  { symbol: "ज", roman: "ja", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palatal)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "Voiced palatal stop; tongue blade on palate with vocal cord buzz." },
  { symbol: "झ", roman: "jha", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palatal)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: true, tip: "Voiced aspirated palatal stop; rich vocal resonance plus breath rush." },
  { symbol: "ञ", roman: "ña", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "तालव्य-नासिक्य (Tālavya-Nāsikya)", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Palatal nasal sound; tongue blade seals palate while air exits nose." },

  { symbol: "ट", roman: "ṭa", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex)", sutra: "ऋटुरषाणां मूर्धा", ghosha: false, mahaprana: false, tip: "CRITICAL: Tongue tip curled backward touching high palate roof. Sharp release!" },
  { symbol: "ठ", roman: "ṭha", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex)", sutra: "ऋटुरषाणां मूर्धा", ghosha: false, mahaprana: true, tip: "Curled tongue at roof with powerful breath release." },
  { symbol: "ड", roman: "ḍa", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Voiced retroflex stop. Tongue curled back with vocal cord hum." },
  { symbol: "ढ", roman: "ḍha", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: true, tip: "Voiced aspirated retroflex stop; deep reverberation." },
  { symbol: "ण", roman: "ṇa", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "मूर्धन्य-नासिक्य (Mūrdhanya-Nāsikya)", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Nasal sound with tongue tip curled back against palate dome." },

  { symbol: "त", roman: "ta", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Dental)", sutra: "ऌतुलसानां दन्ताः", ghosha: false, mahaprana: false, tip: "CRITICAL: Tongue tip touches back of upper front teeth. NOT retroflex!" },
  { symbol: "थ", roman: "tha", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Dental)", sutra: "ऌतुलसानां दन्ताः", ghosha: false, mahaprana: true, tip: "Tongue tip behind upper teeth with strong breath puff." },
  { symbol: "द", roman: "da", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Dental)", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: false, tip: "Voiced dental stop; tongue on upper teeth with clear vocal vibration." },
  { symbol: "ध", roman: "dha", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Dental)", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: true, tip: "Voiced aspirated dental stop; vocal buzz followed by warm breath." },
  { symbol: "न", roman: "na", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "दन्त्य-नासिक्य (Dantya-Nāsikya)", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Dental nasal stop; tongue tip contacts upper teeth while air escapes nose." },

  { symbol: "प", roman: "pa", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "ओष्ठ्य (Oṣṭhya - Labial)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: false, mahaprana: false, tip: "Both lips seal together and open briskly with no aspiration." },
  { symbol: "फ", roman: "pha", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "ओष्ठ्य (Oṣṭhya - Labial)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: false, mahaprana: true, tip: "Bilabial stop with sudden air puff. (Note: Classical 'pha', not English labiodental 'f')." },
  { symbol: "ब", roman: "ba", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "ओष्ठ्य (Oṣṭhya - Labial)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: false, tip: "Voiced bilabial stop; lips close while vocal cords hum." },
  { symbol: "भ", roman: "bha", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "ओष्ठ्य (Oṣṭhya - Labial)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: true, tip: "Voiced aspirated labial stop; vocal cord vibration followed by deep breath." },
  { symbol: "म", roman: "ma", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "ओष्ठ्य-नासिक्य (Oṣṭhya-Nāsikya)", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Both lips seal while voiced sound flows entirely through nose." },

  // --- ANTAḤSTHA (Semivowels - 4) ---
  { symbol: "य", roman: "ya", type: "consonant", varga: "antahastha", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palatal Glide)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "Palatal semivowel; tongue blade approaches hard palate gently." },
  { symbol: "र", roman: "ra", type: "consonant", varga: "antahastha", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex Tap)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Tongue tip taps once lightly against palate dome." },
  { symbol: "ल", roman: "la", type: "consonant", varga: "antahastha", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Dental Lateral)", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: false, tip: "Tongue tip touches upper teeth while air flows around sides." },
  { symbol: "व", roman: "va", type: "consonant", varga: "antahastha", sthana: "dantoṣṭhya", sthana_name: "दन्तोष्ठ्य (Dantoṣṭhya - Teeth & Lips)", sutra: "वकारस्य दन्तोष्ठम्", ghosha: true, mahaprana: false, tip: "Upper front teeth touch inner edge of lower lip lightly." },

  // --- ŪṢMAN (Sibilants & Aspirate - 4) ---
  { symbol: "श", roman: "śa", type: "consonant", varga: "ushma", sthana: "talavya", sthana_name: "तालव्य (Tālavya - Palatal Sibilant)", sutra: "इचुयशानां तालु", ghosha: false, mahaprana: true, tip: "Tongue blade near hard palate produces a soft, whispered hiss (as in 'Śiva')." },
  { symbol: "ष", roman: "ṣa", type: "consonant", varga: "ushma", sthana: "murdhanya", sthana_name: "मूर्धन्य (Mūrdhanya - Retroflex Sibilant)", sutra: "ऋटुरषाणां मूर्धा", ghosha: false, mahaprana: true, tip: "CRITICAL: Tongue tip curled backward to roof producing deep hollow friction (as in 'Viṣṇu')." },
  { symbol: "स", roman: "sa", type: "consonant", varga: "ushma", sthana: "dantya", sthana_name: "दन्त्य (Dantya - Dental Sibilant)", sutra: "ऌतुलसानां दन्ताः", ghosha: false, mahaprana: true, tip: "Crisp hiss with tongue tip close to upper front teeth (as in 'Satya')." },
  { symbol: "ह", roman: "ha", type: "consonant", varga: "ushma", sthana: "kanthya", sthana_name: "कण्ठ्य (Kaṇṭhya - Glottal / Throat)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: true, tip: "Deep unhindered voiced exhalation emerging straight from the throat." },

  // --- SAṂYUKTĀKṢARA (Common Conjuncts - 4) ---
  { symbol: "क्ष", roman: "kṣa", type: "consonant", varga: "samyukta", sthana: "kanthatālavya", sthana_name: "संयुक्ताक्षर (क + ष)", sutra: "क् + ष् = क्ष", ghosha: false, mahaprana: true, tip: "Velar stop 'क' transitioning immediately into retroflex sibilant 'ष'." },
  { symbol: "त्र", roman: "tra", type: "consonant", varga: "samyukta", sthana: "dantamūrdhanya", sthana_name: "संयुक्ताक्षर (त् + र)", sutra: "त् + र् = त्र", ghosha: false, mahaprana: false, tip: "Dental stop 'त' releasing into retroflex tap 'र'." },
  { symbol: "ज्ञ", roman: "jña", type: "consonant", varga: "samyukta", sthana: "talavya", sthana_name: "तालव्य संयुक्ताक्षर (ज् + ञ)", sutra: "ज् + ञ् = ज्ञ", ghosha: true, mahaprana: false, tip: "Classical palatal cluster 'j' + 'ña' (often simplified to 'gya' in modern Hindi)." },
  { symbol: "श्र", roman: "śra", type: "consonant", varga: "samyukta", sthana: "talavya-murdhanya", sthana_name: "संयुक्ताक्षर (श् + र)", sutra: "श् + र् = श्र", ghosha: false, mahaprana: true, tip: "Soft palatal 'श' gliding into rolling 'र' (as in 'Śrī')." },
];

export const SPARSHA_VARGAS = [
  { name: "कवर्ग (Velar)", sthana: "कण्ठ (Throat)", items: ["क", "ख", "ग", "घ", "ङ"] },
  { name: "चवर्ग (Palatal)", sthana: "तालु (Palate)", items: ["च", "छ", "ज", "झ", "ञ"] },
  { name: "टवर्ग (Retroflex)", sthana: "मूर्धा (Roof)", items: ["ट", "ठ", "ड", "ढ", "ण"] },
  { name: "तवर्ग (Dental)", sthana: "दन्त (Teeth)", items: ["त", "थ", "द", "ध", "न"] },
  { name: "पवर्ग (Labial)", sthana: "ओष्ठ (Lips)", items: ["प", "फ", "ब", "भ", "म"] },
];

export const SHIVA_SUTRAS: ShivaSutra[] = [
  { num: 1, sutra: "अ इ उ ण्", desc: "Basic vowels (Hrasva Swaras). Generates the famous 'अण्' pratyāhāra." },
  { num: 2, sutra: "ऋ ऌ क्", desc: "Vocalic liquids. Ends at 'क्' marker." },
  { num: 3, sutra: "ए ओ ङ्", desc: "Guṇa vowels (कण्ठतालु व कण्ठोष्ठ)." },
  { num: 4, sutra: "ऐ औ च्", desc: "Vṛddhi diphthongs. 'अच्' marks ALL vowels in Sanskrit!" },
  { num: 5, sutra: "ह य व र ट्", desc: "Glottal aspirate + semivowels." },
  { num: 6, sutra: "लँ ण्", desc: "Dental lateral semivowel with nasalization marker." },
  { num: 7, sutra: "ञ म ङ ण न म्", desc: "Pancha-nāsikā (All 5 class nasal consonants)." },
  { num: 8, sutra: "झ भ ञ्", desc: "Voiced aspirated stops (4th letter of Palatal & Labial classes)." },
  { num: 9, sutra: "घ ढ ध ष्", desc: "Remaining voiced aspirates (4th letter of Velar, Retroflex, Dental)." },
  { num: 10, sutra: "ज ब ग ड द श्", desc: "All voiced unaspirated stops (3rd column of 5 classes). 'जश्' sandhi!" },
  { num: 11, sutra: "ख फ छ ठ थ च ट त व्", desc: "Unvoiced aspirates (2nd col) + unvoiced stops (1st col)." },
  { num: 12, sutra: "क प य्", desc: "Final unvoiced stops. Forms 'चय्' & 'खर्' pratyāhāras." },
  { num: 13, sutra: "श ष स र्", desc: "The three distinct sibilants (Palatal, Retroflex, Dental)." },
  { num: 14, sutra: "ह ल्", desc: "Final glottal. 'हल्' marks ALL consonants in Sanskrit!" },
];
