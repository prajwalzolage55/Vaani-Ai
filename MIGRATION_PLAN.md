# VaaniAI Tech Stack Migration Plan (Option 2: Next.js + FastAPI)

**Goal:** Convert VaaniAI from a single Flask + HTML/CSS/JS app into a decoupled modern stack:
- **`frontend/`**: **Next.js** (React + TypeScript) hosted on **Vercel**
- **`backend/`**: **FastAPI** (Python) hosted on **Render** (Docker + `uvicorn` + `ffmpeg`), paired with an automatic **global background wake-up ping** on the frontend

> **Why this structure works well:**  
> All your existing Sanskrit rules (`services/phonetics_service.py`), Gemini AI grading (`services/gemini_service.py`), 3-pass Free Mode (`services/free_mode_service.py`), and MongoDB logic (`services/db_service.py`) are already written in clean Python and can move straight into FastAPI with minimal changes. Meanwhile, all screens, authentication UI, charts, and the Sthāna mouth diagram move into a fast Next.js app on Vercel.

---

## 1. Render Sleep Solution (Global Auto Wake-Up Ping)

| Layer | Host | Behavior |
| --- | --- | --- |
| **`frontend/` (Next.js)** | **Vercel** | **Never sleeps** — every page opens immediately. |
| **`backend/` (FastAPI)** | **Render** (`Dockerfile`) | Sleeps after 15 minutes idle on Free tier, **automatically woken up silently on any first page visit** before the user reaches voice features. |

### How the Global Wake-Up Works
1. A lightweight `<BackendWarmup />` client component runs inside the **root Next.js layout (`src/app/layout.tsx`)** — so it triggers on **whichever page the user opens first** (`/`, `/learn`, `/login`, `/dashboard`, `/practice`, `/free`, or `/profile`).
2. Once per ~10 minutes per browser session (`sessionStorage` timestamp check), it silently fires `GET /api/health` (zero user data, zero AI cost, ignored on failure so no popup ever appears).
3. If an already-logged-in user opens `/dashboard` or `/practice` directly from a bookmark while Render is still waking (~20–40s), the UI shows a clean loading message (*"Waking up VaaniAI voice engine..."*) and auto-retries cleanly instead of showing an error.
4. `backend/` uses a **`Dockerfile`** on Render so `ffmpeg` (`.webm` to `.wav` audio conversion) is guaranteed to be installed.

---

## 2. Target Project Folder Structure

```text
vaani/
├── frontend/                     # Next.js (App Router) -> Deploy to Vercel
│   ├── public/
│   │   └── images/               # Optimized web assets (vaani_logo.jpg, manuscripts, etc.)
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx        # Root layout mounting Navbar + global <BackendWarmup />
│   │   │   ├── page.tsx          # Public Home + Quick Sound Tester + Alphabet Explorer + Quiz
│   │   │   ├── learn/page.tsx    # Public Study Hub (Vedic Gallery & Grammar Notes)
│   │   │   ├── login/page.tsx    # Firebase Email/Password & Google Sign-In
│   │   │   └── (workspace)/      # Auth-guarded layout with persistent Left Sidebar
│   │   │       ├── layout.tsx    # Shared Sidebar (Dashboard, Practice, Free Mode, Profile, Sign Out)
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── practice/page.tsx
│   │   │       ├── free/page.tsx
│   │   │       └── profile/page.tsx
│   │   ├── components/
│   │   │   ├── Navbar.tsx        # Public navbar (Home, Alphabet, Study Hub, Sign In / User Menu)
│   │   │   ├── BackendWarmup.tsx # Runs once per session on ANY page load to wake Render
│   │   │   ├── WorkspaceSidebar.tsx
│   │   │   ├── SthanaDiagram.tsx # Interactive SVG vocal tract diagram
│   │   │   ├── AudioRecorder.tsx # Browser MediaRecorder + Sample Demo trigger
│   │   │   └── DiagnosticModal.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx   # Firebase Auth listener + token helper
│   │   └── lib/
│   │       ├── firebase.ts       # Firebase client SDK initialization
│   │       └── api.ts            # Typed fetch wrapper attaching Bearer ID token
│   ├── .env.local                # NEXT_PUBLIC_FIREBASE_* & NEXT_PUBLIC_API_URL (gitignored)
│   └── package.json
│
└── backend/                      # FastAPI (Python 3.11) -> Deploy to Render (Docker)
    ├── main.py                   # FastAPI app entrypoint, CORS, routes (replaces app.py)
    ├── config.py                 # Env settings (GEMINI_API_KEY, MONGO_URI, ALLOWED_ORIGINS, etc.)
    ├── Dockerfile                # Python 3.11 + ffmpeg + uvicorn for Render
    ├── requirements.txt          # fastapi, uvicorn, python-multipart, google-genai, pymongo, google-auth, etc.
    ├── seed/
    │   ├── sounds.json           # 56 canonical phonemes
    │   ├── practice_items.json   # 32 Sanskrit + Hindi exercises
    │   └── seed.py
    ├── services/
    │   ├── auth_service.py       # FastAPI Depends() Firebase ID token verification
    │   ├── db_service.py         # Reused directly (MongoDB + memory fallback)
    │   ├── phonetics_service.py  # Reused directly (Pāṇinian Sthāna & Prayatna rules)
    │   ├── free_mode_service.py  # Reused directly (3-pass diff & grading)
    │   ├── gemini_service.py     # Reused directly (Gemini 2.5 Flash + ffmpeg + fallbacks)
    │   ├── rate_limiter.py       # Adapted as FastAPI dependency
    │   └── scoring.py            # Reused directly
    └── tests/                    # Ported pytest suite using FastAPI TestClient
```

---

## 3. Step-by-Step Execution Plan

### Phase 0 — Prepare & Reorganize Repository
1. Move the existing Python backend files (`services/`, `seed/`, `config.py`, `tests/`) into `backend/`.
2. Move `static/images/` assets into `frontend/public/images/` once Next.js is created.
3. Keep the current Flask `app.py` working in git history until `backend/main.py` passes all tests.

---

### Phase 1 — Convert Backend from Flask to FastAPI (`backend/`)

**What stays untouched (0 logic rewrite):**
- `services/phonetics_service.py`
- `services/free_mode_service.py`
- `services/gemini_service.py`
- `services/db_service.py`
- `services/scoring.py`
- `seed/sounds.json`, `seed/practice_items.json`, `seed/seed.py`

**What changes:**
1. **`requirements.txt`:** Replace `Flask` / `Flask-CORS` / `gunicorn` with `fastapi`, `uvicorn[standard]`, and `python-multipart` (needed for audio file uploads).
2. **`services/auth_service.py`:** Replace Flask `@require_auth` decorator with a FastAPI dependency (`get_current_user`) reading `Authorization: Bearer <firebase_id_token>` via `HTTPBearer` and verifying with `verify_firebase_id_token`.
3. **`services/rate_limiter.py`:** Adapt `rate_limit(...)` into a FastAPI dependency using the same sliding-window MongoDB/memory store.
4. **`main.py` (replaces `app.py`):**
   - Configure `CORSMiddleware` allowing `http://localhost:3000` and your production Vercel domain (no wildcard `*`).
   - Run startup temp-file cleanup via FastAPI `lifespan`.
   - Keep `audio_token` containment (`secure_filename` + `.resolve()` + user ownership check), extension allowlist (`webm, wav, mp3, ogg, m4a`), and `.wav` cleanup in `finally:` blocks.
   - Remove HTML template routes (`/`, `/learn`, `/login`, `/practice`, `/dashboard`, `/profile`) and Flask cookie sessions (`/api/auth/session`, `/api/auth/logout`) — Next.js handles pages and Firebase handles browser login state.
   - Convert REST API endpoints:

| Method | Endpoint | Auth Required | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Health, MongoDB status, Gemini & Demo Mode check |
| `GET` | `/api/items` | No | List practice items (`level`, `language` filters) |
| `GET` | `/api/sounds` | No | Full 56-phoneme catalog |
| `GET` | `/api/sounds/{symbol}` | No | Single phoneme metadata |
| `GET` | `/api/profile` | **Yes (Bearer)** | Fetch or auto-create user profile + growth summary |
| `PUT` | `/api/profile` | **Yes (Bearer)** | Update display name, language, level, daily goal, bio |
| `POST` | `/api/analyze` | **Yes (Bearer)** | Practice Mode audio upload / sample demo evaluation |
| `GET` | `/api/progress` | **Yes (Bearer)** | User attempts + weak sounds grouped by varga + growth |
| `DELETE` | `/api/progress` | **Yes (Bearer)** | Clear all attempts for the signed-in user |
| `GET` | `/api/attempts/{attempt_id}` | **Yes (Bearer)** | Fetch single diagnostic report (owner-only) |
| `DELETE` | `/api/attempts/{attempt_id}` | **Yes (Bearer)** | Delete single attempt (owner-only) |
| `POST` | `/api/free/transcribe` | **Yes (Bearer)** | Free Mode Step 1 (audio -> Devanagari + `audio_token`) |
| `POST` | `/api/free/identify` | **Yes (Bearer)** | Free Mode Step 2 (text-only shloka identification) |
| `POST` | `/api/free/analyze` | **Yes (Bearer)** | Free Mode Step 3 (grading + cleanup of `audio_token`) |

5. **Write `backend/Dockerfile`:** Python 3.11 slim image + `apt-get install -y ffmpeg` + `uvicorn main:app --host 0.0.0.0 --port $PORT` so Render handles `.webm` -> `.wav` audio conversion seamlessly.
6. **Port & Run Backend Tests:** Update `backend/tests/` to use FastAPI `TestClient` and confirm all security, ownership, path traversal, phonetics, rate limit, and API tests pass.

---

### Phase 2 — Create Next.js Frontend & Authentication (`frontend/`)

1. Initialize Next.js (`create-next-app` with TypeScript, App Router, ESLint) in `frontend/` and install `firebase` (npm package) + chart library (`recharts` or `chart.js` / `react-chartjs-2`).
2. Configure theme tokens in `globals.css` (same "Vedic Precision" colors & fonts: Royal Saffron `#E65100`, Sacred Amber `#D97706`, Crisp Canvas `#F8FAFC`, `Plus Jakarta Sans`, `Cinzel`, `Noto Serif Devanagari`, `Eczar`).
3. **Firebase Authentication (`src/lib/firebase.ts` & `src/context/AuthContext.tsx`):**
   - Load public Firebase config from `NEXT_PUBLIC_FIREBASE_*` environment variables (never hardcoded in code).
   - Provide `signInWithEmail`, `signUpWithEmail`, `signInWithGoogle` (popup + redirect fallback), `resetPassword`, and `logout`.
   - Store `user` + loading state cleanly via React Context so all components update automatically on login/logout.
4. **API Client (`src/lib/api.ts`):**
   - Automatically fetches `await user.getIdToken()` and sends `Authorization: Bearer <token>` on every protected call to FastAPI.
   - Handles non-JSON/network errors and shows consistent toast notifications (`ToastContext`).
5. **Login Page (`/login`):**
   - Redirects signed-in users straight to `/dashboard` (respecting safe internal `?next=` paths).

---

### Phase 3 — Build Public Pages in Next.js (`frontend/`)

1. **Top Navbar (`Navbar.tsx`):**
   - Always stays clean: **Home** (`/`), **Alphabet** (`/#varnamala`), **Study Hub** (`/learn`), plus **Sign In** button when logged out (or User Avatar Dropdown -> *Dashboard Workspace*, *My Profile & Growth*, *Sign Out* when logged in).
   - **Practice**, **Free Mode**, and **Dashboard** do **not** appear in the top navbar.
2. **Home Page (`src/app/page.tsx`):**
   - Hero section, Quick Sound Comparison buttons, Practice Preferences console (saves settings to localStorage and profile if signed in), Interactive 46+ Varṇamālā Explorer & Phonetic Modal, and Mini-Quiz (with Reset Quiz button).
3. **Study Hub (`src/app/learn/page.tsx`):**
   - Vedic Heritage Gallery + 6-Tab Classical Sanskrit Phonetics Notes.

---

### Phase 4 — Build Authenticated Workspace & Sidebar (`frontend/`)

1. **Workspace Layout (`src/app/(workspace)/layout.tsx`):**
   - Protects `/dashboard`, `/practice`, `/free`, and `/profile`: redirects unauthenticated visitors to `/login?next=<path>`.
   - Renders the persistent **Workspace Sidebar** on desktop (collapsible horizontal bar on mobile) with:
     - **Dashboard** (`/dashboard`)
     - **Practice** (`/practice`)
     - **Free Mode** (`/free`)
     - **Profile & Growth** (`/profile`)
     - **Sign Out** button
2. **Dashboard (`/dashboard`):**
   - Summary cards, empty-state-safe Accuracy Curve chart (no fake sample scores), Weak Sounds grouped by Varga, Session History table, Clear History, Delete Attempt, and Diagnostic Report Modal (keyboard `Esc` to close).
3. **Practice Mode (`/practice`):**
   - Filter tabs (`All`, `Minimal Pairs`, `Words`, `Shlokas`), Reference Audio playback (`sa-IN` / `hi-IN` fallback + notice toast), Mic Recorder + **Try Sample Audio (No Mic Needed)**, "What You Said" comparison, Character Breakdown, and **Interactive Sthāna Vocal Tract SVG Diagram** (`SthanaDiagram.tsx` supporting all 9 articulation positions including `nasikya`, `kanthatalavya`, `kanthoshthya`, `dantoshthya`).
4. **Free Mode (`/free`):**
   - 5-step progress wizard (Record -> Transcribe -> Identify -> Analyze -> Report) with Back navigation, **Try Sample Recitation**, editable Devanagari transcript, and side-by-side Sthāna mouth diagrams.
5. **Profile & Growth (`/profile`):**
   - Personal stats, daily practice goal progress bar, streak count, weakest varga focus, and editable preferences (`display_name`, `preferred_language`, `level`, `daily_goal`, `bio`).

---

### Phase 5 — Verification & End-to-End Checks

1. **Backend Verification:** Run `pytest -v` in `backend/` verifying auth rejection (`401`), cross-user isolation (`403`), path traversal checks, allowed audio extensions, rate limiting, and phonetics rules.
2. **Frontend Verification:** Run `npm run lint` and `npm run build` in `frontend/` to confirm zero TypeScript or production build errors.
3. **Full Flow Walkthrough:** Test locally (`http://localhost:3000` -> `http://localhost:8000`) for Sign Up/In (Email & Google), Profile update, Practice Mic + Sample Mode, Free Mode 3-pass pipeline, and Dashboard chart updates.

---

### Phase 6 — Cloud Deployment

1. **Deploy `backend/` to Render (Docker):**
   - Connect your GitHub repo -> Root Directory `backend`, Runtime **Docker** (using `backend/Dockerfile` with `ffmpeg` + `uvicorn`).
   - Set environment variables in Render (`GEMINI_API_KEY`, `MONGO_URI`, `FIREBASE_PROJECT_ID`, `ALLOWED_ORIGINS=https://your-app.vercel.app`, `DEMO_MODE=false`).
   - Note the live Render URL (e.g., `https://vaaniai-api.onrender.com`).
2. **Deploy `frontend/` to Vercel:**
   - Set Root Directory in Vercel Project Settings to `frontend`.
   - Add `NEXT_PUBLIC_API_URL` (Render URL) and `NEXT_PUBLIC_FIREBASE_*` keys in Vercel Environment Variables.
3. **Update Firebase Console:**
   - Add your `https://your-app.vercel.app` domain to **Firebase Console -> Authentication -> Settings -> Authorized domains**.
   - If you restricted your browser `FIREBASE_API_KEY` in Google Cloud, include `https://your-app.vercel.app/*`.

---

## 4. Next Step

Approve starting **Phase 0 + Phase 1 (`backend/` FastAPI conversion + `Dockerfile`)** whenever you're ready!
