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
        embedUrl: "https://archive.org/embed/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%201%20Gita%20press",
      },
      {
        label: "Part 2 — Valmiki Ramayana (Gita Press)",
        size: "299.5 MB",
        url: "https://archive.org/download/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%202%20Gita%20press.pdf",
        embedUrl: "https://archive.org/embed/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%202%20Gita%20press",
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
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%201",
      },
      {
        label: "Volume 2",
        size: "15.7 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%202.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%202",
      },
      {
        label: "Volume 3",
        size: "11.7 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%203.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%203",
      },
      {
        label: "Volume 4",
        size: "14.5 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%204.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%204",
      },
      {
        label: "Volume 5",
        size: "9.8 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%205.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%205",
      },
      {
        label: "Volume 6",
        size: "11.5 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%206.pdf",
        embedUrl: "https://archive.org/embed/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%206",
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
  {
    slug: "4-vedas",
    title: "The 4 Vedas",
    sanskrit: "चतुर्वेदाः",
    subtitle: "Rigveda, Yajurveda, Samaveda & Atharvaveda",
    publisher: "Gita Press & Pandit Jaydev Sharma Collection",
    languages: "Sanskrit & Hindi",
    structureLabel: "4 Vedas & 4 Layers",
    structureItems: [
      "Rigveda — Hymns and cosmic praise (10 Mandalas)",
      "Yajurveda — Sacred formulas and rituals",
      "Samaveda — Musical Vedic chants",
      "Atharvaveda — Daily life, healing, and philosophy",
      "Layer 1: Samhita — Core hymns & mantras",
      "Layer 2: Brahmana — Ritual explanations",
      "Layer 3: Aranyaka — Forest contemplations",
      "Layer 4: Upanishad — Philosophical Vedanta",
    ],
    description:
      "The oldest foundational texts of Hindu Dharma. While Gita Press does not publish full standalone translations of the four Samhitas, it publishes Rudrashtadhyayi (from Shukla Yajurveda). Below you can read Rudrashtadhyayi and the complete 4-Veda Hindi & Sanskrit Bhasha Bhashya collection by Pandit Jaydev Sharma directly inside VaaniAI.",
    archiveId: "rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection",
    archivePageUrl: "https://archive.org/details/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection",
    embedUrl: "https://archive.org/embed/rudrashtadhyayi-gita-press-gorakhpur_202310",
    gitaPressPortalUrl: GITA_PRESS_FREE_PORTAL,
    volumes: [
      {
        label: "Rudrashtadhyayi (Shukla Yajurveda) — Gita Press",
        size: "12.7 MB",
        url: "https://archive.org/download/rudrashtadhyayi-gita-press-gorakhpur_202310/Rudrashtadhyayi%20-%20GIta%20Press%20Gorakhpur.pdf",
        embedUrl: "https://archive.org/embed/rudrashtadhyayi-gita-press-gorakhpur_202310",
      },
      {
        label: "Rigveda Samhita — Part 1",
        size: "108.4 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_1_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_1_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Samhita — Part 2",
        size: "69.0 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_2_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_2_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Samhita — Part 3",
        size: "177.8 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_3_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_3_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Samhita — Part 4",
        size: "106.6 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_4_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_4_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Samhita — Part 5",
        size: "173.1 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_5_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_5_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Samhita — Part 6",
        size: "156.8 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_6_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_6_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Samhita — Part 7",
        size: "188.7 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_7_by_Pandit_Jayadevji_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved_Samhita_Bhasha_Bhashya_Part_7_by_Pandit_Jayadevji_Sharma",
      },
      {
        label: "Rigveda Vishay Suchi (Index)",
        size: "46.4 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved%20Vishay%20Suchi%20by%20Pandit_Jayadev_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Rigved%20Vishay%20Suchi%20by%20Pandit_Jayadev_Sharma",
      },
      {
        label: "Yajurveda Samhita — Volume 1",
        size: "168.5 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Yajurveda_Samhita_Vol_1_With_The_Commentary_Of_Jaydev_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Yajurveda_Samhita_Vol_1_With_The_Commentary_Of_Jaydev_Sharma",
      },
      {
        label: "Yajurveda Samhita — Volume 2",
        size: "155.4 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Yajurveda_Samhita_Vol_2_With_The_Commentary_Of_Jaydev_Sharma.pdf.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Yajurveda_Samhita_Vol_2_With_The_Commentary_Of_Jaydev_Sharma.pdf",
      },
      {
        label: "Yajurveda Vishay Suchi (Index)",
        size: "8.4 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Yajurveda%20Vishay%20Suchi%20by%20Pandit_Jayadev_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Yajurveda%20Vishay%20Suchi%20by%20Pandit_Jayadev_Sharma",
      },
      {
        label: "Samaveda Samhita — Complete",
        size: "220.8 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Samved%20Samhita%20(Bhasha%20Bhashya)%20by%20Pandit%20Jayadev%20Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Samved%20Samhita%20(Bhasha%20Bhashya)%20by%20Pandit%20Jayadev%20Sharma",
      },
      {
        label: "Atharvaveda Samhita — Part 1",
        size: "81.2 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Atharva_Veda_Samhita_Part_1_Pandit_Jayadev_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Atharva_Veda_Samhita_Part_1_Pandit_Jayadev_Sharma",
      },
      {
        label: "Atharvaveda Samhita — Part 2",
        size: "98.8 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Atharva_Veda_Samhita_Part_2_Pandit_Jayadev_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Atharva_Veda_Samhita_Part_2_Pandit_Jayadev_Sharma",
      },
      {
        label: "Atharvaveda Samhita — Part 3",
        size: "78.8 MB",
        url: "https://archive.org/download/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Atharva_Veda_Samhita_Part_3_Pandit_Jayadev_Sharma.pdf",
        embedUrl: "https://archive.org/embed/rigveda-yajurveda-samveda-atharvaveda-hindi-by-pandit-jaydev-sharma-collection/Atharva_Veda_Samhita_Part_3_Pandit_Jayadev_Sharma",
      },
    ],
    note: "Embedded reader opens Gita Press's Rudrashtadhyayi (12.7 MB) by default. Click Read Here on any Rigveda, Yajurveda, Samaveda, or Atharvaveda volume to read it directly inside VaaniAI.",
  },
  {
    slug: "4-upavedas",
    title: "The 4 Upavedas",
    sanskrit: "चत्वारः उपवेदाः",
    subtitle: "Ayurveda, Gandharvaveda, Shilpaveda & Dhanurveda",
    publisher: "Classical Archival Editions",
    languages: "Sanskrit, Hindi & English",
    structureLabel: "4 Applied Sciences",
    structureItems: [
      "Ayurveda — Health, medicine & surgery (Charaka & Sushruta)",
      "Gandharvaveda — Music, dance & dramaturgy (Natya Shastra & Sangita Ratnakara)",
      "Shilpaveda — Architecture, sculpture & craft (Kashyapa Shilpa Shastra)",
      "Dhanurveda — Martial arts, archery & strategy (Vasistha & Dhanurveda Samhita)",
    ],
    description:
      "The four Upavedas apply Vedic knowledge to medicine, performing arts, architecture, and defense. Read any foundational classical treatise right inside VaaniAI or download its PDF directly.",
    archiveId: "CharakaSamhitaHindiVolume1",
    archivePageUrl: "https://archive.org/details/CharakaSamhitaHindiVolume1",
    embedUrl: "https://archive.org/embed/CharakaSamhitaHindiVolume1",
    gitaPressPortalUrl: GITA_PRESS_FREE_PORTAL,
    volumes: [
      {
        label: "Ayurveda: Charaka Samhita — Vol. 1 (Hindi + Sanskrit)",
        size: "24.8 MB",
        url: "https://archive.org/download/CharakaSamhitaHindiVolume1/CharakSamhitaAtridevajiGupt.pdf",
        embedUrl: "https://archive.org/embed/CharakaSamhitaHindiVolume1",
      },
      {
        label: "Ayurveda: Sushruta Samhita (Hindi + Sanskrit)",
        size: "62.1 MB",
        url: "https://archive.org/download/in.ernet.dli.2015.540437/2015.540437.Sushrut-Sanhita.pdf",
        embedUrl: "https://archive.org/embed/in.ernet.dli.2015.540437",
      },
      {
        label: "Gandharvaveda: Natya Shastra — Part 1 (Hindi Vyakhya)",
        size: "141.9 MB",
        url: "https://archive.org/download/natyashastraofbharatmunipart1pradipahindivyakhyababulalshuklashastrichowkambhasanskritseries/Natya%20Shastra%20of%20Bharat%20Muni%20Part%201%20Pradipa%20Hindi%20Vyakhya%20Babu%20Lal%20Shukla%20Shastri%20Chowkambha%20Sanskrit%20Series.pdf",
        embedUrl: "https://archive.org/embed/natyashastraofbharatmunipart1pradipahindivyakhyababulalshuklashastrichowkambhasanskritseries",
      },
      {
        label: "Gandharvaveda: Sangita Ratnakara — Vol. 1 (Sanskrit + English)",
        size: "17.8 MB",
        url: "https://archive.org/download/sangitaratnakaraofsankasangaradevashringyr.k.vol1mlbd/Sangita%20Ratnakara%20of%20Sanka%20Sangaradeva%20Shringy%20R.K.%20Vol%201%20MLBD.pdf",
        embedUrl: "https://archive.org/embed/sangitaratnakaraofsankasangaradevashringyr.k.vol1mlbd",
      },
      {
        label: "Shilpaveda: Kashyapa Shilpa Shastra (Sanskrit)",
        size: "0.9 MB",
        url: "https://archive.org/download/KashyapaShilpaShastra/Kashyapa_Shilpa_Shastra.pdf",
        embedUrl: "https://archive.org/embed/KashyapaShilpaShastra",
      },
      {
        label: "Dhanurveda: Dhanurveda Samhita (Hindi + Sanskrit)",
        size: "42.3 MB",
        url: "https://archive.org/download/nYOI_dhanurveda-samhita-by-shri-dwaraka-prasad-shastri-chowkhamba-sanskrit-sansthan-varanasi_202404/Dhanurveda%20Samhita%20By%20Shri%20Dwaraka%20Prasad%20Shastri%20-%20Chowkhamba%20Sanskrit%20Sansthan%20Varanasi.pdf",
        embedUrl: "https://archive.org/embed/nYOI_dhanurveda-samhita-by-shri-dwaraka-prasad-shastri-chowkhamba-sanskrit-sansthan-varanasi_202404",
      },
      {
        label: "Dhanurveda: Vasistha's Dhanurveda Samhita (Sanskrit + English)",
        size: "8.6 MB",
        url: "https://archive.org/download/in.ernet.dli.2015.382701/2015.382701.Vasistas-Dhanurveda.pdf",
        embedUrl: "https://archive.org/embed/in.ernet.dli.2015.382701",
      },
    ],
    note: "Embedded reader opens Charaka Samhita (24.8 MB) by default. Click Read Here on any Upaveda treatise below to read it directly inside VaaniAI.",
  },
];

export function getScriptureBySlug(slug: string): ScriptureEdition | undefined {
  return SCRIPTURE_EDITIONS.find((s) => s.slug === slug);
}
