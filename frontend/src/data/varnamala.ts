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
  { symbol: "अ", roman: "a", type: "vowel", varga: "svara", sthana: "kanthya", sthana_name: "Kanthya · Throat", matra: "1 Beat (Short)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: false, tip: "Open throat in a relaxed, neutral posture. Unobstructed vocal airflow." },
  { symbol: "आ", roman: "aa", type: "vowel", varga: "svara", sthana: "kanthya", sthana_name: "Kanthya · Throat", matra: "2 Beats (Long)", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: false, tip: "Hold throat vowel for two full beats with mouth comfortably open." },
  { symbol: "इ", roman: "i", type: "vowel", varga: "svara", sthana: "talavya", sthana_name: "Talavya · Palate", matra: "1 Beat (Short)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "Middle of tongue arches gently toward the hard palate." },
  { symbol: "ई", roman: "ii", type: "vowel", varga: "svara", sthana: "talavya", sthana_name: "Talavya · Palate", matra: "2 Beats (Long)", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "High front palatal sound sustained for two full beats." },
  { symbol: "उ", roman: "u", type: "vowel", varga: "svara", sthana: "oshthya", sthana_name: "Oshthya · Lips", matra: "1 Beat (Short)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: false, tip: "Lips rounded forward into a neat circle without dental contact." },
  { symbol: "ऊ", roman: "uu", type: "vowel", varga: "svara", sthana: "oshthya", sthana_name: "Oshthya · Lips", matra: "2 Beats (Long)", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: false, tip: "Long rounded lip vowel sustained with clear resonance." },
  { symbol: "ऋ", roman: "ri", type: "vowel", varga: "svara", sthana: "murdhanya", sthana_name: "Murdhanya · Roof of Palate", matra: "1 Beat (Short)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Curl tongue tip lightly toward the palate roof. Uttered as pure vowel, not 'ri'." },
  { symbol: "ॠ", roman: "rii", type: "vowel", varga: "svara", sthana: "murdhanya", sthana_name: "Murdhanya · Roof of Palate", matra: "2 Beats (Long)", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Long vocalic retroflex held for two counts with arched tongue tip." },
  { symbol: "ऌ", roman: "lri", type: "vowel", varga: "svara", sthana: "dantya", sthana_name: "Dantya · Teeth", matra: "1 Beat (Short)", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: false, tip: "Tongue tip placed near upper teeth; pure vocalic 'l'." },
  { symbol: "ए", roman: "e", type: "vowel", varga: "svara", sthana: "kanthatālavya", sthana_name: "Kanthatalavya · Throat & Palate", matra: "2 Beats (Compound)", sutra: "एदैतोः कण्ठतालु", ghosha: true, mahaprana: false, tip: "Compound vowel gliding smoothly from open throat toward palate." },
  { symbol: "ऐ", roman: "ai", type: "vowel", varga: "svara", sthana: "kanthatālavya", sthana_name: "Kanthatalavya · Throat & Palate", matra: "2 Beats (Compound)", sutra: "एदैतोः कण्ठतालु", ghosha: true, mahaprana: false, tip: "Wide open throat glide upward towards high palate." },
  { symbol: "ओ", roman: "o", type: "vowel", varga: "svara", sthana: "kanthoṣṭhya", sthana_name: "Kanthoshthya · Throat & Lips", matra: "2 Beats (Compound)", sutra: "ओदौतोः कण्ठोष्ठम्", ghosha: true, mahaprana: false, tip: "Open throat combined with medium rounded lips." },
  { symbol: "औ", roman: "au", type: "vowel", varga: "svara", sthana: "kanthoṣṭhya", sthana_name: "Kanthoshthya · Throat & Lips", matra: "2 Beats (Compound)", sutra: "ओदौतोः कण्ठोष्ठम्", ghosha: true, mahaprana: false, tip: "Open throat 'a' gliding forward to fully rounded lips 'u'." },
  { symbol: "अं", roman: "am", type: "vowel", varga: "ayogavaha", sthana: "nasika", sthana_name: "Nasikya · Nasal Resonance", matra: "1 Beat", sutra: "नासिकानुस्वारस्य", ghosha: true, mahaprana: false, tip: "Pure nasal resonance through the nasal cavity following a vowel." },
  { symbol: "अः", roman: "ah", type: "vowel", varga: "ayogavaha", sthana: "kanthya", sthana_name: "Kanthya · Visarga Breath", matra: "Half Beat", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: false, mahaprana: true, tip: "Gentle puff of air echoing the timbre of the preceding vowel." },

  // --- SPARSHA VYAÑJANA (The 25 Class Consonants) ---
  { symbol: "क", roman: "ka", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "Kanthya · Throat", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: false, mahaprana: false, tip: "Back of tongue lightly contacts soft palate; unaspirated, crisp stop." },
  { symbol: "ख", roman: "kha", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "Kanthya · Throat", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: false, mahaprana: true, tip: "Same place as 'क' but release an energetic warm breath burst." },
  { symbol: "ग", roman: "ga", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "Kanthya · Throat", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: false, tip: "Voiced throat stop; vocal cords vibrate with gentle breath." },
  { symbol: "घ", roman: "gha", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "Kanthya · Throat", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: true, tip: "Voiced aspirated sound; strong vibration combined with heavy throat breath." },
  { symbol: "ङ", roman: "nga", type: "consonant", varga: "ka-varga", sthana: "kanthya", sthana_name: "Kanthya · Throat Nasal", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Nasal stop of Ka-varga. Soft palate lowers while tongue back seals throat." },

  { symbol: "च", roman: "ca", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "Talavya · Palate", sutra: "इचुयशानां तालु", ghosha: false, mahaprana: false, tip: "Blade of tongue presses flat against hard palate; pure unvoiced palatal." },
  { symbol: "छ", roman: "cha", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "Talavya · Palate", sutra: "इचुयशानां तालु", ghosha: false, mahaprana: true, tip: "Same contact as 'च' followed by an explosive aspirated breath." },
  { symbol: "ज", roman: "ja", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "Talavya · Palate", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "Voiced palatal stop; tongue blade on palate with vocal cord buzz." },
  { symbol: "झ", roman: "jha", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "Talavya · Palate", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: true, tip: "Voiced aspirated palatal stop; rich vocal resonance plus breath rush." },
  { symbol: "ञ", roman: "nya", type: "consonant", varga: "ca-varga", sthana: "talavya", sthana_name: "Talavya · Palate Nasal", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Palatal nasal sound; tongue blade seals palate while air exits nose." },

  { symbol: "ट", roman: "ta (retroflex)", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "Murdhanya · Roof of Palate", sutra: "ऋटुरषाणां मूर्धा", ghosha: false, mahaprana: false, tip: "Tongue tip curled backward touching high palate roof. Sharp release." },
  { symbol: "ठ", roman: "tha (retroflex)", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "Murdhanya · Roof of Palate", sutra: "ऋटुरषाणां मूर्धा", ghosha: false, mahaprana: true, tip: "Curled tongue at roof with powerful breath release." },
  { symbol: "ड", roman: "da (retroflex)", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "Murdhanya · Roof of Palate", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Voiced retroflex stop. Tongue curled back with vocal cord hum." },
  { symbol: "ढ", roman: "dha (retroflex)", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "Murdhanya · Roof of Palate", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: true, tip: "Voiced aspirated retroflex stop; deep reverberation." },
  { symbol: "ण", roman: "na (retroflex)", type: "consonant", varga: "ta-retroflex-varga", sthana: "murdhanya", sthana_name: "Murdhanya · Roof Nasal", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Nasal sound with tongue tip curled back against palate dome." },

  { symbol: "त", roman: "ta (dental)", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "Dantya · Teeth", sutra: "ऌतुलसानां दन्ताः", ghosha: false, mahaprana: false, tip: "Tongue tip touches back of upper front teeth. Keep it flat against teeth." },
  { symbol: "थ", roman: "tha (dental)", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "Dantya · Teeth", sutra: "ऌतुलसानां दन्ताः", ghosha: false, mahaprana: true, tip: "Tongue tip behind upper teeth with strong breath puff." },
  { symbol: "द", roman: "da (dental)", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "Dantya · Teeth", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: false, tip: "Voiced dental stop; tongue on upper teeth with clear vocal vibration." },
  { symbol: "ध", roman: "dha (dental)", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "Dantya · Teeth", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: true, tip: "Voiced aspirated dental stop; vocal buzz followed by warm breath." },
  { symbol: "न", roman: "na (dental)", type: "consonant", varga: "ta-dental-varga", sthana: "dantya", sthana_name: "Dantya · Teeth Nasal", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Dental nasal stop; tongue tip contacts upper teeth while air escapes nose." },

  { symbol: "प", roman: "pa", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "Oshthya · Lips", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: false, mahaprana: false, tip: "Both lips seal together and open briskly with no aspiration." },
  { symbol: "फ", roman: "pha", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "Oshthya · Lips", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: false, mahaprana: true, tip: "Bilabial stop with sudden air puff (both lips, not English 'f')." },
  { symbol: "ब", roman: "ba", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "Oshthya · Lips", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: false, tip: "Voiced bilabial stop; lips close while vocal cords hum." },
  { symbol: "भ", roman: "bha", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "Oshthya · Lips", sutra: "उपूपध्मानीयानामोष्ठौ", ghosha: true, mahaprana: true, tip: "Voiced aspirated labial stop; vocal cord vibration followed by deep breath." },
  { symbol: "म", roman: "ma", type: "consonant", varga: "pa-varga", sthana: "oshthya", sthana_name: "Oshthya · Lip Nasal", sutra: "ञमङणनमानां नासिका च", ghosha: true, mahaprana: false, tip: "Both lips seal while voiced sound flows entirely through nose." },

  // --- ANTAHSTHA (Semivowels - 4) ---
  { symbol: "य", roman: "ya", type: "consonant", varga: "antahastha", sthana: "talavya", sthana_name: "Talavya · Palate Glide", sutra: "इचुयशानां तालु", ghosha: true, mahaprana: false, tip: "Palatal semivowel; tongue blade approaches hard palate gently." },
  { symbol: "र", roman: "ra", type: "consonant", varga: "antahastha", sthana: "murdhanya", sthana_name: "Murdhanya · Roof Tap", sutra: "ऋटुरषाणां मूर्धा", ghosha: true, mahaprana: false, tip: "Tongue tip taps once lightly against palate dome." },
  { symbol: "ल", roman: "la", type: "consonant", varga: "antahastha", sthana: "dantya", sthana_name: "Dantya · Dental Lateral", sutra: "ऌतुलसानां दन्ताः", ghosha: true, mahaprana: false, tip: "Tongue tip touches upper teeth while air flows around sides." },
  { symbol: "व", roman: "va", type: "consonant", varga: "antahastha", sthana: "dantoṣṭhya", sthana_name: "Dantoshthya · Teeth & Lips", sutra: "वकारस्य दन्तोष्ठम्", ghosha: true, mahaprana: false, tip: "Upper front teeth touch inner edge of lower lip lightly." },

  // --- USHMAN (Sibilants & Aspirate - 4) ---
  { symbol: "श", roman: "sha (palatal)", type: "consonant", varga: "ushma", sthana: "talavya", sthana_name: "Talavya · Palatal Sibilant", sutra: "इचुयशानां तालु", ghosha: false, mahaprana: true, tip: "Tongue blade near hard palate produces a soft whispered hiss (as in Shiva)." },
  { symbol: "ष", roman: "sha (retroflex)", type: "consonant", varga: "ushma", sthana: "murdhanya", sthana_name: "Murdhanya · Roof Sibilant", sutra: "ऋटुरषाणां मूर्धा", ghosha: false, mahaprana: true, tip: "Tongue tip curled backward to roof producing hollow friction (as in Vishnu)." },
  { symbol: "स", roman: "sa", type: "consonant", varga: "ushma", sthana: "dantya", sthana_name: "Dantya · Dental Sibilant", sutra: "ऌतुलसानां दन्ताः", ghosha: false, mahaprana: true, tip: "Crisp hiss with tongue tip close to upper front teeth (as in Satya)." },
  { symbol: "ह", roman: "ha", type: "consonant", varga: "ushma", sthana: "kanthya", sthana_name: "Kanthya · Throat", sutra: "अकुहविसर्जनीयानां कण्ठः", ghosha: true, mahaprana: true, tip: "Deep unhindered voiced exhalation emerging straight from the throat." },

  // --- SAMYUKTAKSHARA (Common Conjuncts - 4) ---
  { symbol: "क्ष", roman: "ksha", type: "consonant", varga: "samyukta", sthana: "kanthatālavya", sthana_name: "Conjunct · क + ष", sutra: "क् + ष् = क्ष", ghosha: false, mahaprana: true, tip: "Velar stop 'क' transitioning immediately into retroflex sibilant 'ष'." },
  { symbol: "त्र", roman: "tra", type: "consonant", varga: "samyukta", sthana: "dantamūrdhanya", sthana_name: "Conjunct · त् + र", sutra: "त् + र् = त्र", ghosha: false, mahaprana: false, tip: "Dental stop 'त' releasing into retroflex tap 'र'." },
  { symbol: "ज्ञ", roman: "jnya", type: "consonant", varga: "samyukta", sthana: "talavya", sthana_name: "Conjunct · ज् + ञ", sutra: "ज् + ञ् = ज्ञ", ghosha: true, mahaprana: false, tip: "Classical palatal cluster 'j' + 'nya'." },
  { symbol: "श्र", roman: "shra", type: "consonant", varga: "samyukta", sthana: "talavya-murdhanya", sthana_name: "Conjunct · श् + र", sutra: "श् + र् = श्र", ghosha: false, mahaprana: true, tip: "Soft palatal 'श' gliding into rolling 'र' (as in Shri)." },
];

export const SPARSHA_VARGAS = [
  { name: "Ka-Varga (Velar)", sthana: "Throat", items: ["क", "ख", "ग", "घ", "ङ"] },
  { name: "Ca-Varga (Palatal)", sthana: "Palate", items: ["च", "छ", "ज", "झ", "ञ"] },
  { name: "Ta-Varga (Retroflex)", sthana: "Roof of Palate", items: ["ट", "ठ", "ड", "ढ", "ण"] },
  { name: "Ta-Varga (Dental)", sthana: "Teeth", items: ["त", "थ", "द", "ध", "न"] },
  { name: "Pa-Varga (Labial)", sthana: "Lips", items: ["प", "फ", "ब", "भ", "म"] },
];

export const SHIVA_SUTRAS: ShivaSutra[] = [
  { num: 1, sutra: "अ इ उ ण्", desc: "Short vowels forming the An group." },
  { num: 2, sutra: "ऋ ऌ क्", desc: "Vocalic liquids ending at the K marker." },
  { num: 3, sutra: "ए ओ ङ्", desc: "Guna compound vowels." },
  { num: 4, sutra: "ऐ औ च्", desc: "Vriddhi diphthongs; 'Ac' marks all vowels." },
  { num: 5, sutra: "ह य व र ट्", desc: "Glottal aspirate and semivowels." },
  { num: 6, sutra: "लँ ण्", desc: "Dental lateral semivowel." },
  { num: 7, sutra: "ञ म ङ ण न म्", desc: "The five nasal consonants." },
  { num: 8, sutra: "झ भ ञ्", desc: "Voiced aspirated palatal and labial stops." },
  { num: 9, sutra: "घ ढ ध ष्", desc: "Voiced aspirated velar, retroflex, and dental stops." },
  { num: 10, sutra: "ज ब ग ड द श्", desc: "All voiced unaspirated stops." },
  { num: 11, sutra: "ख फ छ ठ थ च ट त व्", desc: "Unvoiced stops and aspirates." },
  { num: 12, sutra: "क प य्", desc: "Final unvoiced stops." },
  { num: 13, sutra: "श ष स र्", desc: "The three distinct sibilants." },
  { num: 14, sutra: "ह ल्", desc: "Final aspirate; 'Hal' marks all consonants." },
];
