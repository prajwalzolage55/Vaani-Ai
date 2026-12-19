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
    step: "Step 1 • Easiest Start",
    nodeId: "itihasa",
    title: "2 Itihāsas & Bhagavad Gītā",
    desc: "Start with timeless stories & life lessons",
  },
  {
    step: "Step 2 • Core Philosophy",
    nodeId: "upanishads",
    title: "108 Upaniṣads",
    desc: "Short dialogues on mind, soul & truth",
  },
  {
    step: "Step 3 • The Source",
    nodeId: "vedas",
    title: "4 Vedas & 6 Vedāṅgas",
    desc: "Foundational hymns & Sanskrit sound science",
  },
];

export const SCRIPTURE_ROOT: ScriptureNode = {
  id: "root",
  slug: "sanatana-shastras",
  branch: "root",
  title: "Hindu Dharma Scriptures",
  sanskrit: "सनातन धर्म शास्त्र कोषः",
  countBadge: "2 Main Branches",
  shortHint: "Complete visual map of sacred knowledge",
  overview:
    "All Hindu sacred texts flow from two clear branches: Śruti (ancient spiritual truths discovered in deep meditation) and Smṛti (texts written by sages to teach dharma, science, and stories in everyday life).",
  contains: [
    "Śruti — Eternal revealed truths (4 Vedas & 108 Upaniṣads)",
    "Smṛti — Practical tradition, epics, sciences & Purāṇas",
  ],
  whereToStart:
    "If you are completely new, do not try to read the Vedas first. Begin with the Bhagavad Gītā or Rāmāyaṇa under Smṛti, then explore short Upaniṣads.",
};

export const SHRUTI_NODES: ScriptureNode[] = [
  {
    id: "vedas",
    slug: "4-vedas",
    branch: "shruti",
    title: "4 Vedas",
    sanskrit: "चतुर्वेदाः",
    countBadge: "4 Books • 4 Layers",
    shortHint: "Ṛg, Yajur, Sāma & Atharva — the oldest bedrock",
    overview:
      "The 4 Vedas are the oldest sacred texts of Sanātana Dharma. Rather than one story book, each Veda is a collection of hymns, melodies, ritual guides, and deep spiritual reflections organized into 4 layers.",
    contains: [
      "Ṛgveda (ऋग्वेदः) — Hymns of praise & cosmic order",
      "Yajurveda (यजुर्वेदः) — Sacred formulas & Yajña procedures",
      "Sāmaveda (सामवेदः) — Musical Vedic chants & melodies",
      "Atharvaveda (अथर्ववेदः) — Healing, daily life & philosophical hymns",
    ],
    whereToStart:
      "In the next step, clicking 4 Vedas will open the dedicated reader to explore each Veda's 4 internal layers (Saṃhitā, Brāhmaṇa, Āraṇyaka, Upaniṣad).",
    vaaniLink: { href: "/free", label: "Chant Vedic Mantras in Free Mode →" },
  },
  {
    id: "upanishads",
    slug: "108-upanishads",
    branch: "shruti",
    title: "108 Upaniṣads",
    sanskrit: "अष्टोत्तरशतम् उपनिषदः",
    countBadge: "108 Texts • 10 Principal",
    shortHint: "Deep dialogues on Ātman, Brahman & inner peace",
    beginnerStart: true,
    overview:
      "Known as Vedānta ('the culmination of the Vedas'), the Upaniṣads leave behind complex rituals and ask timeless human questions: Who am I? What is consciousness? How do we find lasting peace?",
    contains: [
      "10 Principal (Mukhya) Upaniṣads — Core philosophical canon",
      "108 Traditional Upaniṣads mapped across the 4 Vedas",
      "Written as intimate teacher–student dialogues",
    ],
    whereToStart:
      "Start with Īśa Upaniṣad (only 18 short verses!) or Kaṭha Upaniṣad. The full 108 index will open on its own dedicated page in the next step.",
  },
];

export const SMRITI_NODES: ScriptureNode[] = [
  {
    id: "itihasa",
    slug: "itihasa-gita",
    branch: "smriti",
    title: "2 Itihāsas & Bhagavad Gītā",
    sanskrit: "इतिहासः व श्रीमद्भगवद्गीता",
    countBadge: "2 Epics + Gītā",
    shortHint: "Rāmāyaṇa, Mahābhārata & Bhagavad Gītā",
    beginnerStart: true,
    overview:
      "Itihāsa means 'history as it happened.' Through vivid human stories of duty, family, ethics, and courage, the Epics bring abstract Vedic wisdom into real life—and the Bhagavad Gītā gives the clearest 700-verse handbook of Karma, Bhakti, and Jñāna.",
    contains: [
      "Vālmīki Rāmāyaṇa (7 Kāṇḍas)",
      "Mahābhārata (18 Parvas)",
      "Śrīmad Bhagavad Gītā (18 Chapters • 700 Ślokas)",
    ],
    whereToStart:
      "This is the #1 starting point for beginners. Start with Bhagavad Gītā Chapter 2 or Chapter 12, or read the story of the Rāmāyaṇa.",
    vaaniLink: { href: "/translator", label: "Translate Gītā Ślokas →" },
  },
  {
    id: "upavedas",
    slug: "4-upavedas",
    branch: "smriti",
    title: "4 Upavedas",
    sanskrit: "चत्वारः उपवेदाः",
    countBadge: "4 Applied Sciences",
    shortHint: "Medicine, Arts, Architecture & Martial Science",
    overview:
      "Hindu tradition never separated spirituality from everyday practical life. The 4 Upavedas apply Vedic knowledge directly to health, fine arts, engineering, and protection.",
    contains: [
      "Āyurveda — Health, herbs & longevity",
      "Gāndharvaveda — Classical music, rāga & dance",
      "Śilpa / Sthāpatyaveda — Architecture & sculpture",
      "Dhanurveda — Martial science & strategy",
    ],
    whereToStart:
      "Explore whichever area interests you in daily life—Āyurveda for wellness or Gāndharvaveda for Indian classical music.",
  },
  {
    id: "vedangas",
    slug: "6-vedangas",
    branch: "smriti",
    title: "6 Vedāṅgas",
    sanskrit: "षड्वेदाङ्गानि",
    countBadge: "6 Tools",
    shortHint: "Phonetics, Grammar, Meter, Etymology & Astronomy",
    overview:
      "Vedāṅga means 'limbs of the Veda'—six essential study tools created so learners could pronounce Sanskrit accurately, understand grammar, preserve poetic rhythm, and calculate sacred dates.",
    contains: [
      "Śikṣā (Phonetics) & Chandas (Poetic Meter)",
      "Vyākaraṇa (Sanskrit Grammar) & Nirukta (Etymology)",
      "Jyotiṣa (Astronomy / Calendar) & Kalpa (Ritual Manuals)",
    ],
    whereToStart:
      "You are already using two Vedāṅgas right inside VaaniAI: Śikṣā in Practice Mode and Jyotiṣa in our Hindu Calendar!",
    vaaniLink: { href: "/learn", label: "Open Śikṣā & Grammar Hub →" },
  },
  {
    id: "mahapuranas",
    slug: "18-mahapuranas",
    branch: "smriti",
    title: "18 Mahāpurāṇas",
    sanskrit: "अष्टादश महापुराणानि",
    countBadge: "18 Great Puranas",
    shortHint: "Sacred stories of creation, devotion & cosmos",
    overview:
      "The 18 Mahāpurāṇas teach dharma and devotion through rich stories of Viṣṇu, Śiva, Devī, cosmic cycles, sacred rivers, and festivals.",
    contains: [
      "6 Sāttvika (Viṣṇu-centered, incl. Śrīmad Bhāgavata)",
      "6 Rājasika (Brahmā / Creation-centered)",
      "6 Tāmasika (Śiva-centered, incl. Śiva & Skanda)",
    ],
    whereToStart:
      "Begin with selected stories from Śrīmad Bhāgavata or Viṣṇu Purāṇa. Full index & details will open on its dedicated page in the next step.",
  },
  {
    id: "upapuranas",
    slug: "18-upapuranas",
    branch: "smriti",
    title: "18 Upapurāṇas",
    sanskrit: "अष्टादश उपपुराणानि",
    countBadge: "18 Secondary Puranas",
    shortHint: "Regional traditions, temples & festival lore",
    overview:
      "Companion texts to the 18 Mahāpurāṇas that preserve beloved regional narratives, temple traditions, and focused stories around Gaṇeśa, Sūrya, Devī, and sages.",
    contains: [
      "18 Canonical Upapurāṇas (e.g. Gaṇeśa, Kālikā, Narasiṃha, Sūrya)",
      "Elaborates local festivals & sacred pilgrimage sites",
    ],
    whereToStart:
      "Read after exploring a few Mahāpurāṇas. Clicking this category will link to the full 18 Upapurāṇas list in the next step.",
  },
  {
    id: "darsanas",
    slug: "6-darshanas",
    branch: "smriti",
    title: "6 Darśanas",
    sanskrit: "षड्दर्शनानि",
    countBadge: "6 Philosophical Schools",
    shortHint: "Logic, Yoga, Consciousness & Vedānta inquiry",
    overview:
      "Darśana means 'a way of seeing truth.' These 6 classical philosophical schools use logic, science of mind, and meditation sūtras to explore reality—including Patañjali's Yoga Sūtras.",
    contains: [
      "Sāṅkhya & Yoga (Mind, Prakṛti & Meditation)",
      "Nyāya & Vaiśeṣika (Logic, Debate & Atomism)",
      "Pūrva Mīmāṃsā & Vedānta (Action & Ultimate Reality)",
    ],
    whereToStart:
      "Start with Patañjali's Yoga Sūtras (Chapter 1) if you want practical mental focus and meditation tools.",
  },
  {
    id: "dharmashastra",
    slug: "dharmashastra-niti",
    branch: "smriti",
    title: "Dharmaśāstra & Nīti",
    sanskrit: "धर्मशास्त्रम् व नीतिग्रन्थाः",
    countBadge: "Ethics & Law",
    shortHint: "Civic ethics, governance & wise daily conduct",
    overview:
      "Practical manuals on ethics, personal character, governance, economics, and wise decision-making—from Vidura Nīti in the Mahābhārata to Kauṭilya's Arthaśāstra.",
    contains: [
      "Nīti Texts (Vidura Nīti, Chāṇakya Nīti, Pañcatantra)",
      "Dharma Smṛtis (Yājñavalkya, Parāśara, Manu)",
      "Governance (Kauṭilya's Arthaśāstra)",
    ],
    whereToStart:
      "Read Vidura Nīti or Chāṇakya Nīti for short, memorable, practical Sanskrit verses on character and leadership.",
  },
  {
    id: "agamas",
    slug: "agamas-stotras",
    branch: "smriti",
    title: "Āgamas & Stotras",
    sanskrit: "आगमाः व स्तोत्राणि",
    countBadge: "Devotion & Practice",
    shortHint: "Temple worship, mantras, Sahasranāmas & chants",
    overview:
      "While Vedas are philosophy & cosmic hymn, Āgamas and Stotras guide living devotion: temple architecture, daily pūjā, meditation rituals, and beloved Sanskrit hymns.",
    contains: [
      "Śaiva, Vaiṣṇava (Pāñcarātra) & Śākta Āgamas",
      "Devī Māhātmyam (Durgā Saptaśatī)",
      "Sahasranāmas & Stotras (Viṣṇu, Lalitā, Śiva Tāṇḍava)",
    ],
    whereToStart:
      "Listen to and practice chanting a short Stotra like Bhaja Govindam or Hanumān Cālīsā to build daily devotional rhythm.",
    vaaniLink: { href: "/panchang", label: "Check Today's Muhūrta & Vrat →" },
  },
];

export const ALL_SCRIPTURE_NODES: ScriptureNode[] = [
  SCRIPTURE_ROOT,
  ...SHRUTI_NODES,
  ...SMRITI_NODES,
];
