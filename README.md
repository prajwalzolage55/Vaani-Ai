# VaaniAI (वाणीAI)

### AI-Powered Sanskrit Pronunciation & Phonetic Correction System
**Grounded in Indian Knowledge Systems (Pāṇinīya Śikṣā — Vedāṅga of Phonetics)**

[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688.svg)](https://fastapi.tiangolo.com/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16_App_Router-black.svg)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E.svg)](https://supabase.com/)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini-google--genai-orange.svg)](https://aistudio.google.com/)

---

## 📌 Problem & IKS Innovation

Learners of Sanskrit frequently struggle to produce accurate classical pronunciations—especially confusing:
- **Dental (त) vs Retroflex (ट)**
- **Dental Voiced (द) vs Retroflex Voiced (ड)**
- **Unaspirated Alpaprāṇa (ग / क / प) vs Aspirated Mahāprāṇa (घ / ख / फ)**
- **Palatal (श) vs Retroflex (ष) vs Dental (स)**

Generic speech-to-text models auto-correct the speaker's mispronunciations instead of reporting what was articulated. **VaaniAI keeps phonetic rules deterministic:**

1. **Acoustic Transcription:** Google Gemini (`google-genai`) transcribes the raw Devanagari sounds articulated in the recording (with `DEMO_MODE` sample fallback when needed).
2. **Deterministic Pāṇinian Comparative Engine:** FastAPI compares target vs. heard phonemes against our 56-phoneme Sanskrit catalog in `backend/seed/sounds.json` / Supabase, computing exact differences in **Sthāna** (place of articulation), **Pratna** (aspiration), and **Ghoṣa** (voicing).
3. **Interactive Sthāna Vocal Tract SVG:** Learners see an anatomical sagittal vocal tract diagram (`SthanaDiagram.tsx`) showing expected vs. articulated tongue placement and classical Pāṇinian sutras.

---

## 🏗️ System Architecture & Tech Stack

- **Frontend (`frontend/`):** Next.js 16 (App Router, React 19, TypeScript), Firebase Authentication (Email/Password + Google OAuth), custom interactive SVG vocal tract (`SthanaDiagram`), SVG Accuracy Curve (`AccuracyChart`), and `/api/warmup` edge-cached Render pre-warmer.
- **Backend (`backend/`):** Python FastAPI (`uvicorn`), Firebase ID token verification (`google-auth`), deterministic Pāṇinian phonetics & scoring engine, per-user rate limiter, and `Dockerfile` (with `ffmpeg` for `.webm` -> `.wav` conversion).
- **Database:** Supabase (PostgreSQL via PostgREST) with RLS enabled, explicit `service_role` grants, and automatic in-memory + JSON seed fallback when Supabase is unreachable locally.

---

## 🚀 Local Setup & Running

### Prerequisites
- **Python 3.11+** (with `.venv` in repo root or `backend/`)
- **Node.js 20+** and **npm**
- **ffmpeg** (installed on PATH locally, or bundled inside `backend/Dockerfile` for Docker/Render)
- Optional **Supabase** (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`) and **Google Gemini API Key** (`GEMINI_API_KEY`)
- **Firebase project** with Email/Password and Google sign-in enabled

### 1. Backend Setup (`backend/`)

```bash
# Activate virtual environment (Windows PowerShell)
.venv\Scripts\Activate.ps1

# Install backend runtime & test dependencies
pip install -r backend/requirements.txt -r backend/requirements-dev.txt
```

Configure `backend/.env` (copy from `backend/.env.example`):

```ini
PORT=8000
FASTAPI_DEBUG=False
SECRET_KEY=replace_with_random_64_char_hex_secret
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SECRET_KEY=sb_secret_your_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
DEMO_MODE=true
FIREBASE_PROJECT_ID=your_firebase_project_id
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
RATE_LIMIT_ENABLED=true
```

Start the FastAPI backend (`http://127.0.0.1:8000`):

```bash
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

*(Optional)* Run `backend/supabase_schema.sql` in Supabase SQL Editor, then seed Supabase manually:

```bash
python backend/seed/seed.py
```

### 2. Frontend Setup (`frontend/`)

Configure `frontend/.env.local` (copy from `frontend/.env.example`):

```ini
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_web_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

Install & start Next.js (`http://localhost:3000`):

```bash
npm install --prefix frontend
npm run dev --prefix frontend
```

---

## 🧪 Verification Commands

```bash
# Backend security, auth, isolation, rate-limit, and phonetics tests
pytest backend/tests -v

# Frontend linting & production Next.js + TypeScript build
npm run lint --prefix frontend
npm run build --prefix frontend
```

---

## 🛠️ API Reference (`backend/main.py`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check, Supabase status, Gemini config & Demo Mode state |
| `GET` | `/api/items?level=&language=` | Public | Returns filtered Sanskrit & Hindi practice exercises |
| `GET` | `/api/sounds` | Public | Returns complete 56-phoneme catalog |
| `GET` | `/api/sounds/{symbol}` | Public | Retrieves Pāṇinian phonetic metadata (Sthāna, Prayatna, Sutra) |
| `GET` / `PUT` | `/api/profile` | Bearer | Reads or updates learner preferences and growth summary |
| `POST` | `/api/analyze` | Bearer | Evaluates Practice Mode recording or sample audio |
| `GET` / `DELETE` | `/api/progress` | Bearer | Fetches or clears authenticated learner's history |
| `GET` / `DELETE` | `/api/attempts/{attempt_id}` | Bearer | Reads or deletes a single owned attempt diagnostic |
| `POST` | `/api/free/transcribe` | Bearer | Free Mode Pass 1: Speech-to-Devanagari transcription |
| `POST` | `/api/free/identify` | Bearer | Free Mode Pass 2: Shloka source & IKS grammar lookup |
| `POST` | `/api/free/analyze` | Bearer | Free Mode Pass 3: Detailed phonetic diff & Sthāna comparison |

---

## 📂 Project Directory Structure

```text
vaani/
├── backend/
│   ├── main.py                      # FastAPI app, routes, security headers, CORS
│   ├── config.py                    # Env config, ALLOWED_ORIGINS, upload limits
│   ├── Dockerfile                   # Docker image with ffmpeg + uvicorn for Render
│   ├── requirements.txt             # Production Python dependencies
│   ├── requirements-dev.txt         # Test dependencies (pytest, httpx)
│   ├── .env.example                 # Backend environment template
│   ├── seed/
│   │   ├── seed.py                  # Supabase upsert helper
│   │   ├── sounds.json              # 56 Devanagari sounds with Sthana & Sutras
│   │   └── practice_items.json      # 32 Sanskrit & Hindi practice items
│   ├── services/
│   │   ├── auth_service.py          # Firebase ID token verification (google-auth)
│   │   ├── db_service.py            # Supabase PostgREST + in-memory fallback + growth stats
│   │   ├── free_mode_service.py     # Free Mode alignment & Paninian diff
│   │   ├── gemini_service.py        # Google Gemini SDK + retry + DEMO_MODE
│   │   ├── phonetics_service.py     # Paninian Shiksha comparator
│   │   ├── rate_limiter.py          # Supabase RPC / memory sliding-window limiter
│   │   └── scoring.py               # Articulatory scoring engine
│   └── tests/
│       ├── conftest.py
│       ├── test_auth_and_profiles.py
│       └── test_security_and_fixes.py
├── frontend/
│   ├── public/images/               # Compressed web images & SVG illustrations
│   ├── src/
│   │   ├── app/                     # Next.js App Router pages & /api/warmup route
│   │   ├── components/              # Navbar, Sidebar, SthanaDiagram, AccuracyChart, etc.
│   │   ├── context/                 # AuthContext (Firebase) & ToastContext
│   │   ├── data/varnamala.ts        # Varṇamālā alphabet catalog
│   │   ├── hooks/useAudioRecorder.ts
│   │   ├── lib/                     # api.ts, firebase.ts, speech.ts
│   │   ├── styles/                  # style.css & varnamala.css
│   │   └── types/vaani.ts
│   ├── .env.example
│   ├── next.config.ts
│   └── package.json
├── AUDIT_REPORT.md
├── MIGRATION_PLAN.md
└── README.md
```

---

## 🏛️ Grounded in Pāṇinīya Śikṣā

> **अकुहविसर्जनीयानां कण्ठः** — Kaṇṭha (Throat / Velum)  
> **इचुयशानां तालु** — Tālu (Hard Palate)  
> **ऋटुरषाणां मूर्धा** — Mūrdhā (Roof / Retroflex)  
> **ऌतुलसानां दन्ताः** — Danta (Upper Teeth / Dental)  
> **उपूपध्मानीयानामोष्ठौ** — Oṣṭha (Lips / Labial)  
> **ञमङणननां नासिका च** — Nāsikā (Nasal Cavity)
