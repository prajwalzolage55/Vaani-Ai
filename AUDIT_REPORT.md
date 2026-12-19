# VaaniAI — Complete Audit & Fix Status Report

**Architecture:** Next.js 16 (`frontend/`) + FastAPI (`backend/`) + Firebase Auth + MongoDB / JSON Seed Fallback  
**Access Model:** Completely free for all signed-in learners (no pricing tiers or daily AI quota gates)  
**Latest Verified Checks:**
- `pytest backend/tests -v` -> **19 passed, 1 warning in 6.13s** (offline in-memory DB store + mocked Firebase/Gemini stubs)
- `npm run lint --prefix frontend` -> **0 errors, 0 warnings** (`eslint`)
- `npm run build --prefix frontend` -> **Passed** (`Next.js 16.5.1`, TypeScript check clean, `11/11` routes built)

---

## Executive Summary

The codebase has been converted from legacy Flask/static HTML/CSS/JS into a decoupled **Next.js (`frontend/`) + FastAPI (`backend/`)** architecture, legacy Flask files have been removed, and all security, config, performance, and UX fixes discovered during audits have been applied:

- **Authentication & Authorization (`backend/services/auth_service.py`, `frontend/src/context/AuthContext.tsx`):** Firebase Email/Password + Google OAuth sign-in in Next.js, cryptographic Firebase ID token verification on every protected FastAPI route (`401` on missing/invalid tokens, `403` on cross-user access), fail-closed guard requiring `FIREBASE_PROJECT_ID`, and immediate user/token reload after email registration so `displayName` reaches `/api/profile` right away.
- **Security & Privacy (`backend/main.py`, `backend/config.py`):** Removed legacy `:5000` CORS defaults and `FLASK_DEBUG`, enforced allowed audio extensions and `16 MB` max upload size (`413`), bound `free_<uid_tag>_...` upload tokens strictly inside `UPLOAD_FOLDER` per user, added `.webm`/`.wav`/stale upload cleanup, rate limiting (`429`), security headers (`nosniff`, `SAMEORIGIN`, `Cache-Control: no-store` on private APIs), and generic error messages without exception string leaks. React JSX escaping prevents XSS across all views.
- **Speed & Assets (`frontend/public/`):** Removed unused starter SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`); `frontend/public/images/` totals **480,278 bytes (~469 KB)**. Added edge-cached `/api/warmup` (`BackendWarmup.tsx`) to pre-wake the backend cleanly, `next/font/google` optimization, memory-cached phoneme lookups in `db_service.py`, and dependency-free SVG `AccuracyChart` & `SthanaDiagram` components.
- **UI/UX & Navigation (`frontend/src/`):** Kept the top navbar clean (**Home**, **Alphabet**, **Study Hub** + **Sign In** / user menu), placed authenticated tools (**Dashboard**, **Practice**, **Free Mode**, **Profile & Growth**) inside `WorkspaceSidebar`, separated Study Hub (`/learn`), added 5 Hindi items (`32` total items) and 12 phonemes (`56` total in `sounds.json`), fixed `व` (`dantoṣṭhya`) sutra lookup, added **What You Said**, **Try Sample Audio**, empty-state chart guard, `Esc` modal closing, and clear session-expiry errors in Free Mode.

---

## Audit Findings & Resolution Table

| Category | Previous Finding | Current Status | Notes |
| --- | --- | --- | --- |
| Auth Config Safety | `verify_firebase_id_token` could pass empty `audience=""` when `FIREBASE_PROJECT_ID` was unset; unit test ran under mocked fixture | **Fixed & Verified** | Added fail-closed `FIREBASE_PROJECT_ID` guard in `auth_service.py` and unmocked unit test `test_real_auth_service_validation_without_mock` |
| Email Signup Profile Sync | `signUpEmail` called `updateProfile` without reloading user/token, risking missing `display_name` on initial `/api/profile` sync | **Fixed & Verified** | Reloads user & refreshes Firebase ID token (`getIdToken(true)`) inside `AuthContext.tsx` |
| Backend Port & Origins Config | `backend/.env` had legacy `PORT=5000`; `config.py` still allowed `:5000` origins | **Fixed & Verified** | Updated `backend/.env` to `PORT=8000` + `FASTAPI_DEBUG`; trimmed `:5000` defaults in `backend/config.py` |
| Free Mode Session Guard | `getIdToken()` returning `null` exited silently in Free Mode steps | **Fixed & Verified** | Throws explicit `"Your session has expired. Please sign in again."` error banner/toast |
| Documentation & Starter Assets | Root `README.md` / `AUDIT_REPORT.md` referenced deleted Flask files; 5 starter Next.js SVGs sat unused in `frontend/public/` | **Fixed & Verified** | Deleted starter SVGs (`frontend/public/` now `480,278` bytes) and updated `README.md` + `AUDIT_REPORT.md` |
| Gemini Retry Delay (Minor Note) | `time.sleep(delay)` in `backend/services/gemini_service.py` pauses synchronously during 503/429 retries | **Acceptable / Noted** | Runs inside FastAPI's `run_in_threadpool` worker so the async event loop is not blocked |
| Voice Playback | `audio_url` in `practice_items.json` is empty, falling back to browser speech synthesis (`sa-IN` / `hi-IN`) | **Operational Upgrade Later** | Notice toast informs learners when Indian TTS voices are unavailable; pre-recorded `.mp3`/`.wav` URLs can be populated later |

---

## What Needs Live Environment Verification Later

Offline checks cannot test live browser sessions or external cloud APIs directly. Verify these in your browser before adding production traffic or deploying:
1. **Live Chrome Walkthrough:** Email/Password Sign Up/In + Google OAuth popup (`AuthContext.tsx`), Profile update persistence, Practice Mode real mic recording, Free Mode 3-pass flow, and live Dashboard SVG chart updates.
2. **MongoDB Atlas Persistence:** Confirm `MONGO_URI` in `backend/.env` connects outside local offline/sandbox limits so user profiles, attempt histories, and TTL rate limits persist across restarts.
3. **Live Gemini Audio Grading:** Run real microphone recordings in Practice Mode (`/api/analyze`) and Free Mode (`/api/free/*`) with `DEMO_MODE=false` and your `GEMINI_API_KEY`.
