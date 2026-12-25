export interface ScripturePdfVolume {
  label: string;
  size: string;
  url: string;
  embedUrl?: string;
}

export interface ScriptureEdition {
  slug: string;
  title: string;
  sanskrit: string;
  subtitle: string;
  publisher: string;
  languages: string;
  structureLabel: string;
  structureItems: string[];
  description: string;
  archiveId: string;
  archivePageUrl: string;
  embedUrl: string;
  gitaPressPortalUrl: string;
  volumes: ScripturePdfVolume[];
  note: string;
}

export const GITA_PRESS_FREE_PORTAL = "https://gitapress.org/e-book-free";

export const SCRIPTURE_EDITIONS: ScriptureEdition[] = [
  {
    slug: "bhagavad-gita",
    title: "Shrimad Bhagavad Gita",
    sanskrit: "श्रीमद्भगवद्गीता",
    subtitle: "18 Chapters • 700 Verses",
    publisher: "Gita Press, Gorakhpur",
    languages: "Sanskrit, Hindi & English",
    structureLabel: "18 Chapters (Adhyayas)",
    structureItems: [
      "1. Arjuna Vishada Yoga",
      "2. Sankhya Yoga",
      "3. Karma Yoga",
      "4. Jnana Karma Sanyasa Yoga",
      "5. Karma Sanyasa Yoga",
      "6. Dhyana Yoga",
      "7. Jnana Vijnana Yoga",
      "8. Aksara Brahma Yoga",
      "9. Raja Vidya Raja Guhya Yoga",
      "10. Vibhuti Yoga",
      "11. Vishvarupa Darshana Yoga",
      "12. Bhakti Yoga",
      "13. Kshetra Kshetrajna Vibhaga Yoga",
      "14. Gunatraya Vibhaga Yoga",
      "15. Purushottama Yoga",
      "16. Daivasura Sampad Vibhaga Yoga",
      "17. Shraddhatraya Vibhaga Yoga",
      "18. Moksha Sanyasa Yoga",
    ],
    description:
      "The timeless dialogue between Bhagavan Sri Krishna and Arjuna on dharma, self-knowledge, selfless action, devotion, and inner steadiness. This archival Gita Press Gorakhpur edition includes the original Sanskrit shlokas with Hindi and English translations.",
    archiveId:
      "gWMf_srimad-bhagavad-gita-sanskrit-text-with-hindi-and-english-trans.-gita-press-gorakhpur",
    archivePageUrl:
      "https://archive.org/details/gWMf_srimad-bhagavad-gita-sanskrit-text-with-hindi-and-english-trans.-gita-press-gorakhpur",
    embedUrl:
      "https://archive.org/embed/gWMf_srimad-bhagavad-gita-sanskrit-text-with-hindi-and-english-trans.-gita-press-gorakhpur",
    gitaPressPortalUrl: GITA_PRESS_FREE_PORTAL,
    volumes: [
      {
        label: "Complete Edition (Sanskrit + Hindi + English)",
        size: "88.8 MB",
        url: "https://archive.org/download/gWMf_srimad-bhagavad-gita-sanskrit-text-with-hindi-and-english-trans.-gita-press-gorakhpur/Srimad%20Bhagavad%20Gita%20(Sanskrit%20Text%20With%20Hindi%20And%20English%20Trans.)%20-%20Gita%20Press,%20Gorakhpur.pdf",
        embedUrl: "https://archive.org/embed/gWMf_srimad-bhagavad-gita-sanskrit-text-with-hindi-and-english-trans.-gita-press-gorakhpur",
      },
    ],
    note: "Served from Internet Archive's scanned Gita Press Gorakhpur edition. You can also browse Gita Press's official free e-books portal.",
  },
  {
    slug: "valmiki-ramayana",
    title: "Valmiki Ramayana",
    sanskrit: "श्रीमद्वाल्मीकिरामायणम्",
    subtitle: "7 Kandas • 2-Part Set",
    publisher: "Gita Press, Gorakhpur",
    languages: "Sanskrit & Hindi",
    structureLabel: "7 Kandas",
    structureItems: [
      "1. Bala Kanda — Birth & early years of Sri Rama",
      "2. Ayodhya Kanda — Exile from Ayodhya",
      "3. Aranya Kanda — Forest life & abduction of Sita",
      "4. Kishkindha Kanda — Alliance with Hanuman & Sugriva",
      "5. Sundara Kanda — Hanuman's journey to Lanka",
      "6. Yuddha Kanda — Great war & return to Ayodhya",
      "7. Uttara Kanda — Later reign of Sri Rama",
    ],
    description:
      "Composed by Maharshi Valmiki, the Adi Kavya narrates the life and ideals of Sri Rama across seven Kandas. This scanned 2-part Gita Press Gorakhpur set presents the complete Sanskrit text with Hindi translation.",
    archiveId: "valmiki-ramayana_202404",
    archivePageUrl: "https://archive.org/details/valmiki-ramayana_202404",
    embedUrl: "https://archive.org/embed/valmiki-ramayana_202404",
    gitaPressPortalUrl: GITA_PRESS_FREE_PORTAL,
    volumes: [
      {
        label: "Part 1 — Valmiki Ramayana (Gita Press)",
        size: "306.4 MB",
        url: "https://archive.org/download/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%201%20Gita%20press.pdf",
        embedUrl: "https://archive.org/embed/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%201%20Gita%20press.pdf",
      },
      {
        label: "Part 2 — Valmiki Ramayana (Gita Press)",
        size: "299.5 MB",
        url: "https://archive.org/download/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%202%20Gita%20press.pdf",
        embedUrl: "https://archive.org/embed/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%202%20Gita%20press.pdf",
      },
    ],
    note: "Each part is a high-resolution scan (~300 MB). Use the online reader above for instant browsing without downloading the full PDF.",
  },
  {
    slug: "mahabharata",
    title: "Mahabharata",
    sanskrit: "महाभारतम्",
    subtitle: "18 Parvas • 6-Volume Set",
    publisher: "Gita Press, Gorakhpur",
    languages: "Sanskrit & Hindi",
    structureLabel: "18 Parvas",
    structureItems: [
      "1. Adi Parva",
      "2. Sabha Parva",
      "3. Vana (Aranyaka) Parva",
      "4. Virata Parva",
      "5. Udyoga Parva",
      "6. Bhishma Parva (contains Bhagavad Gita)",
      "7. Drona Parva",
      "8. Karna Parva",
      "9. Shalya Parva",
      "10. Sauptika Parva",
      "11. Stri Parva",
      "12. Shanti Parva",
      "13. Anushasana Parva",
      "14. Ashvamedhika Parva",
      "15. Ashramavasika Parva",
      "16. Mausala Parva",
      "17. Mahaprasthanika Parva",
      "18. Svargarohana Parva",
    ],
    description:
      "Authored by Maharshi Veda Vyasa, the Mahabharata is the world's largest epic poem spanning eighteen Parvas—including the Bhagavad Gita within Bhishma Parva. All six compact PDF volumes of the Gita Press Gorakhpur Hindi & Sanskrit edition are available below.",
    archiveId: "mahabharata-by-gita-press-in-hindi-and-sanskrit",
    archivePageUrl: "https://archive.org/details/mahabharata-by-gita-press-in-hindi-and-sanskrit",
    embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit",
    gitaPressPortalUrl: GITA_PRESS_FREE_PORTAL,
    volumes: [
      {
        label: "Volume 1",
        size: "11.4 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%201.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%201.pdf",
      },
      {
        label: "Volume 2",
        size: "15.7 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%202.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%202.pdf",
      },
      {
        label: "Volume 3",
        size: "11.7 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%203.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%203.pdf",
      },
      {
        label: "Volume 4",
        size: "14.5 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%204.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%204.pdf",
      },
      {
        label: "Volume 5",
        size: "9.8 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%205.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%205.pdf",
      },
      {
        label: "Volume 6",
        size: "11.5 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%206.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%206.pdf",
      },
    ],
    note: "Complete 6-volume Gita Press Hindi & Sanskrit set in lightweight PDF files (10–16 MB each).",
  },
  {
    slug: "108-upanishads",
    title: "108 Upanishads",
    sanskrit: "उपनिषदः (१०८)",
    subtitle: "Principal Gita Press Editions & Complete 108 Set",
    publisher: "Gita Press, Gorakhpur & Archival Collections",
    languages: "Sanskrit & Hindi",
    structureLabel: "10 Principal (Mukhya) Upanishads",
    structureItems: [
      "1. Isha Upanishad (Shukla Yajurveda)",
      "2. Kena Upanishad (Samaveda)",
      "3. Katha Upanishad (Krishna Yajurveda)",
      "4. Prashna Upanishad (Atharvaveda)",
      "5. Mundaka Upanishad (Atharvaveda)",
      "6. Mandukya Upanishad (Atharvaveda)",
      "7. Taittiriya Upanishad (Krishna Yajurveda)",
      "8. Aitareya Upanishad (Rigveda)",
      "9. Chandogya Upanishad (Samaveda)",
      "10. Brihadaranyaka Upanishad (Shukla Yajurveda)",
    ],
    description:
      "Known as Vedanta, the Upanishads explore consciousness, the self (Atman), and ultimate reality (Brahman). Gita Press published the celebrated Upanishad Ank anthology and principal Upanishads with Shankaracharya's commentary; below you can read Upanishad Ank online and download both the Gita Press editions and complete 108 Upanishads collections for free.",
    archiveId: "upanishad-ank-gitapress",
    archivePageUrl: "https://archive.org/details/upanishad-ank-gitapress",
    embedUrl: "https://archive.org/embed/upanishad-ank-gitapress",
    gitaPressPortalUrl: GITA_PRESS_FREE_PORTAL,
    volumes: [
      {
        label: "Upanishad Ank — Gita Press (Code-659, Hindi)",
        size: "57.6 MB",
        url: "https://archive.org/download/upanishad-ank-gitapress/Upanishad_Ank_Gitapress.pdf",
        embedUrl: "https://archive.org/embed/upanishad-ank-gitapress",
      },
      {
        label: "Taittiriya Upanishad (Shankara Bhashya) — Gita Press",
        size: "85.6 MB",
        url: "https://archive.org/download/nIwn_taitiriya-upanishad-with-translated-shankara-bhashya-gita-press/Taitiriya%20Upanishad%20with%20Translated%20Shankara%20Bhashya%20-%20Gita%20Press.pdf",
        embedUrl: "https://archive.org/embed/nIwn_taitiriya-upanishad-with-translated-shankara-bhashya-gita-press",
      },
      {
        label: "Aitareya Upanishad — Gita Press",
        size: "149.5 MB",
        url: "https://archive.org/download/aitareya-upanishad-gita-press-gorakhpur/Aitareya%20Upanishad%20-%20Gita%20Press%20Gorakhpur.pdf",
        embedUrl: "https://archive.org/embed/aitareya-upanishad-gita-press-gorakhpur",
      },
      {
        label: "Chandogya Upanishad — Gita Press",
        size: "400.6 MB",
        url: "https://archive.org/download/phAO_chandogya-upanishad-gita-press-gorakhpur/Chandogya%20Upanishad%20-%20Gita%20Press%20Gorakhpur.pdf",
        embedUrl: "https://archive.org/embed/phAO_chandogya-upanishad-gita-press-gorakhpur",
      },
      {
        label: "Ishadi Nau Upanishad (9 Principal) — Gita Press",
        size: "433.8 MB",
        url: "https://archive.org/download/ccKE_ishadi-nau-upnishad-shankar-bhashyarth-gita-press-gorakhpur/Ishadi%20Nau%20Upnishad%20%5BShankar%20Bhashyarth%5D%20-%20Gita%20Press%20Gorakhpur.pdf",
        embedUrl: "https://archive.org/embed/ccKE_ishadi-nau-upnishad-shankar-bhashyarth-gita-press-gorakhpur",
      },
      {
        label: "Mandukya Upanishad — Gita Press",
        size: "445.0 MB",
        url: "https://archive.org/download/mandukya-upanishad-gita-press-gorakhpur/Mandukya%20Upanishad%20-%20Gita%20Press%20Gorakhpur.pdf",
        embedUrl: "https://archive.org/embed/mandukya-upanishad-gita-press-gorakhpur",
      },
      {
        label: "Complete 108 Upanishads (1925, Nirnay Sagar Press · Sanskrit)",
        size: "155.8 MB",
        url: "https://archive.org/download/Ishadi108Upanishads1925INirnaySagarPress/Ishadi%20108%20Upanishads%201925%20I%20-%20Nirnay%20Sagar%20Press.pdf",
        embedUrl: "https://archive.org/embed/Ishadi108Upanishads1925INirnaySagarPress",
      },
      {
        label: "108 Upanishad — Gyan Khand (Hindi + Sanskrit)",
        size: "218.5 MB",
        url: "https://archive.org/download/108-upanishad-gyan-khand-with-hindi-trans.-by-ram-sharma-sanskriti-sansthan-bareli/108%20Upanishad%20(Gyan%20Khand)%20with%20Hindi%20Trans.%20by%20Ram%20Sharma%20-%20Sanskriti%20Sansthan%20Bareli.pdf",
        embedUrl: "https://archive.org/embed/108-upanishad-gyan-khand-with-hindi-trans.-by-ram-sharma-sanskriti-sansthan-bareli",
      },
      {
        label: "108 Upanishad — Sadhana Khand (Hindi + Sanskrit)",
        size: "202.9 MB",
        url: "https://archive.org/download/uvxi_108-upanishad-sadhana-khand-by-shri-ram-sharma-acharya-1967-bareli-sanskriti-sansthan/108%20Upanishad%20Sadhana%20Khand%20By%20Shri%20Ram%20Sharma%20Acharya%201967%20Bareli%20-%20Sanskriti%20Sansthan.pdf",
        embedUrl: "https://archive.org/embed/uvxi_108-upanishad-sadhana-khand-by-shri-ram-sharma-acharya-1967-bareli-sanskriti-sansthan",
      },
    ],
    note: "Embedded reader shows Gita Press's Upanishad Ank (57.6 MB). Download any Gita Press principal edition or complete 108 Upanishads collection below.",
  },
];

export function getScriptureBySlug(slug: string): ScriptureEdition | undefined {
  return SCRIPTURE_EDITIONS.find((s) => s.slug === slug);
}
