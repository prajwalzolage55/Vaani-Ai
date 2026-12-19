export interface ScriptureNode {
  id: string;
  slug: string;
  branch: "root" | "shruti" | "smriti";
  title: string;
  sanskrit: string;
  countBadge: string;
  shortHint: string;
  beginnerStart?: boolean;
  overview: string;
  contains: string[];
  whereToStart: string;
  vaaniLink?: { href: string; label: string };
}

export const BEGINNER_PATH_STEPS = [
  {
    step: "Step 1 • Best Start",
    nodeId: "itihasa",
    title: "Epics & Bhagavad Gita",
    desc: "Stories and practical life wisdom.",
  },
  {
    step: "Step 2 • Philosophy",
    nodeId: "upanishads",
    title: "108 Upanishads",
    desc: "Short dialogues on mind and truth.",
  },
  {
    step: "Step 3 • Foundation",
    nodeId: "vedas",
    title: "4 Vedas & 6 Vedangas",
    desc: "Ancient hymns and Sanskrit tools.",
  },
];

export const SCRIPTURE_ROOT: ScriptureNode = {
  id: "root",
  slug: "sanatana-shastras",
  branch: "root",
  title: "Hindu Dharma Scriptures",
  sanskrit: "सनातन धर्म शास्त्र कोषः",
  countBadge: "2 Branches",
  shortHint: "Complete visual map of sacred texts",
  overview:
    "Hindu scriptures are organized into two clear branches: Shruti (eternal truths revealed in meditation) and Smriti (traditions, epics, sciences, and practical guides).",
  contains: [
    "Shruti — 4 Vedas and 108 Upanishads",
    "Smriti — Epics, Puranas, Upavedas, Vedangas, and Philosophy",
  ],
  whereToStart:
    "Start with the Bhagavad Gita or Ramayana under Smriti, then explore short Upanishads like Isha or Katha.",
};

export const SHRUTI_NODES: ScriptureNode[] = [
  {
    id: "vedas",
    slug: "4-vedas",
    branch: "shruti",
    title: "4 Vedas",
    sanskrit: "चतुर्वेदाः",
    countBadge: "4 Vedas",
    shortHint: "Rig, Yajur, Sama, and Atharva",
    overview:
      "The 4 Vedas are the oldest foundational texts of Hinduism. Each Veda contains four internal layers: hymns (Samhita), ritual notes (Brahmana), contemplations (Aranyaka), and philosophy (Upanishad).",
    contains: [
      "Rigveda — Hymns and cosmic praise",
      "Yajurveda — Sacred formulas and rituals",
      "Samaveda — Musical Vedic chants",
      "Atharvaveda — Daily life, healing, and philosophy",
    ],
    whereToStart:
      "Read a few translated hymns first. Full 4-Veda breakdown opens on its dedicated page in the next step.",
    vaaniLink: { href: "/free", label: "Practice Vedic Chants" },
  },
  {
    id: "upanishads",
    slug: "108-upanishads",
    branch: "shruti",
    title: "108 Upanishads",
    sanskrit: "उपनिषदः",
    countBadge: "108 Texts",
    shortHint: "Core dialogues on soul and inner peace",
    beginnerStart: true,
    overview:
      "Known as Vedanta, the Upanishads explore consciousness, the self (Atman), and ultimate reality (Brahman) through short teacher-student conversations.",
    contains: [
      "10 Principal (Mukhya) Upanishads",
      "108 Canonical texts across the 4 Vedas",
    ],
    whereToStart:
      "Begin with Isha Upanishad (18 verses) or Katha Upanishad. All 108 texts will open on a dedicated page next.",
  },
];

export const SMRITI_NODES: ScriptureNode[] = [
  {
    id: "itihasa",
    slug: "itihasa-gita",
    branch: "smriti",
    title: "2 Epics & Bhagavad Gita",
    sanskrit: "इतिहासः व भगवद्गीता",
    countBadge: "Start Here",
    shortHint: "Ramayana, Mahabharata, and Gita",
    beginnerStart: true,
    overview:
      "The two great epics teach duty, ethics, and courage through memorable human stories. Inside the Mahabharata sits the Bhagavad Gita, a clear 700-verse guide for daily living.",
    contains: [
      "Valmiki Ramayana (7 Kandas)",
      "Mahabharata (18 Parvas)",
      "Bhagavad Gita (18 Chapters)",
    ],
    whereToStart:
      "Best starting point for beginners. Try Bhagavad Gita Chapter 2 or Chapter 12 first.",
    vaaniLink: { href: "/translator", label: "Translate Gita Shlokas" },
  },
  {
    id: "upavedas",
    slug: "4-upavedas",
    branch: "smriti",
    title: "4 Upavedas",
    sanskrit: "चत्वारः उपवेदाः",
    countBadge: "4 Sciences",
    shortHint: "Health, music, architecture, strategy",
    overview:
      "Practical branches of traditional knowledge applying spiritual principles to medicine, fine arts, design, and defense.",
    contains: [
      "Ayurveda — Health and medicine",
      "Gandharvaveda — Music and dance",
      "Shilpaveda — Architecture and craft",
      "Dhanurveda — Martial arts and strategy",
    ],
    whereToStart:
      "Explore whichever subject fits your daily interest, such as Ayurveda or classical music.",
  },
  {
    id: "vedangas",
    slug: "6-vedangas",
    branch: "smriti",
    title: "6 Vedangas",
    sanskrit: "षड्वेदाङ्गानि",
    countBadge: "6 Tools",
    shortHint: "Phonetics, grammar, meter, astronomy",
    overview:
      "Six study disciplines created to help learners pronounce Sanskrit accurately, master grammar, preserve rhythm, and calculate sacred dates.",
    contains: [
      "Shiksha (Phonetics) & Chandas (Meter)",
      "Vyakarana (Grammar) & Nirukta (Etymology)",
      "Jyotisha (Astronomy) & Kalpa (Rituals)",
    ],
    whereToStart:
      "VaaniAI already teaches Shiksha in Practice Mode and Jyotisha in the Hindu Calendar.",
    vaaniLink: { href: "/learn", label: "Open Study Hub" },
  },
  {
    id: "mahapuranas",
    slug: "18-mahapuranas",
    branch: "smriti",
    title: "18 Mahapuranas",
    sanskrit: "महापुराणानि",
    countBadge: "18 Books",
    shortHint: "Cosmic stories, devotion, and heritage",
    overview:
      "Eighteen grand encyclopedic texts presenting devotion, creation stories, sacred rivers, and festivals in approachable narrative form.",
    contains: [
      "6 Sattvika (Vishnu & Bhagavata)",
      "6 Rajasika (Creation & Brahma)",
      "6 Tamasika (Shiva & Skanda)",
    ],
    whereToStart:
      "Start with stories from the Bhagavata Purana. All 18 books open on a dedicated page in the next step.",
  },
  {
    id: "upapuranas",
    slug: "18-upapuranas",
    branch: "smriti",
    title: "18 Upapuranas",
    sanskrit: "उपपुराणानि",
    countBadge: "18 Books",
    shortHint: "Regional stories and temple traditions",
    overview:
      "Secondary Purana texts preserving regional stories, pilgrimage heritage, and festival traditions around Ganesha, Devi, and Surya.",
    contains: [
      "18 Canonical Upapuranas",
      "Regional temple and festival lore",
    ],
    whereToStart:
      "Best explored after reading a few Mahapuranas. Full list opens on its own page next.",
  },
  {
    id: "darsanas",
    slug: "6-darshanas",
    branch: "smriti",
    title: "6 Darshanas",
    sanskrit: "षड्दर्शनानि",
    countBadge: "6 Schools",
    shortHint: "Logic, Yoga, and Vedanta philosophy",
    overview:
      "Six classical philosophical schools exploring logic, physics, mind, meditation, and consciousness—including Patanjali's Yoga Sutras.",
    contains: [
      "Sankhya & Yoga",
      "Nyaya & Vaisheshika",
      "Mimamsa & Vedanta",
    ],
    whereToStart:
      "Start with Patanjali's Yoga Sutras if you want clear, structured guidance on meditation.",
  },
  {
    id: "dharmashastra",
    slug: "dharmashastra-niti",
    branch: "smriti",
    title: "Dharma & Niti Texts",
    sanskrit: "धर्म व नीतिः",
    countBadge: "Ethics",
    shortHint: "Daily ethics, law, and governance",
    overview:
      "Practical handbooks on personal character, wisdom, social responsibility, and leadership.",
    contains: [
      "Vidura Niti & Chanakya Niti",
      "Arthashastra & Dharma Smritis",
    ],
    whereToStart:
      "Read Vidura Niti or Chanakya Niti for short, practical wisdom verses.",
  },
  {
    id: "agamas",
    slug: "agamas-stotras",
    branch: "smriti",
    title: "Agamas & Stotras",
    sanskrit: "आगमाः व स्तोत्राणि",
    countBadge: "Devotion",
    shortHint: "Temple worship, mantras, and hymns",
    overview:
      "Living devotional literature guiding daily prayer, temple traditions, and musical Sanskrit hymns.",
    contains: [
      "Shaiva, Vaishnava & Shakta Agamas",
      "Sahasranamas & Devotional Stotras",
    ],
    whereToStart:
      "Try chanting short hymns like Bhaja Govindam or Hanuman Chalisa.",
    vaaniLink: { href: "/panchang", label: "Open Hindu Calendar" },
  },
];

export const ALL_SCRIPTURE_NODES: ScriptureNode[] = [
  SCRIPTURE_ROOT,
  ...SHRUTI_NODES,
  ...SMRITI_NODES,
];
