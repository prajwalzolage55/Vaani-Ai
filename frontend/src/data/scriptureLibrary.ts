export interface ScripturePdfVolume {
  label: string;
  size: string;
  url: string;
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
      },
      {
        label: "Part 2 — Valmiki Ramayana (Gita Press)",
        size: "299.5 MB",
        url: "https://archive.org/download/valmiki-ramayana_202404/Valmiki%20Ramayan%20Part%202%20Gita%20press.pdf",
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
      },
      {
        label: "Volume 2",
        size: "15.7 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%202.pdf",
      },
      {
        label: "Volume 3",
        size: "11.7 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%203.pdf",
      },
      {
        label: "Volume 4",
        size: "14.5 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%204.pdf",
      },
      {
        label: "Volume 5",
        size: "9.8 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%205.pdf",
      },
      {
        label: "Volume 6",
        size: "11.5 MB",
        url: "https://archive.org/download/mahabharata-by-gita-press-in-hindi-and-sanskrit/Mahabharata%20Volume%206.pdf",
      },
    ],
    note: "Complete 6-volume Gita Press Hindi & Sanskrit set in lightweight PDF files (10–16 MB each).",
  },
];

export function getScriptureBySlug(slug: string): ScriptureEdition | undefined {
  return SCRIPTURE_EDITIONS.find((s) => s.slug === slug);
}
