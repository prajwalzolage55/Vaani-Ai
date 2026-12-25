# VaaniAI — Full Multi-Role Code Review & Audit

**Date:** December 25, 2026  
**Baseline Commit:** `961274a` (`main`) + pending translator transparency update  
**Stack:** Next.js 16 (Vercel) · FastAPI (Render) · Supabase (PostgreSQL via PostgREST) · Firebase Auth + Admin SDK · Gemini + Groq + OpenRouter

---

## Executive Summary

VaaniAI's core architecture, Firebase authentication, per-user isolation, fast Groq-first translator, Supabase PostgreSQL migration, and Admin Control Panel (`/admin`) are built, pushed, and verified (`42/42` backend tests passing, ESLint clean, Next.js production build `23/23` routes passing, live Supabase seeded with `56` sounds and `32` practice items, admin user active in `public.users`). This audit tracks what is already resolved and the remaining reliability, security, AI quality, business, and UI/UX improvements to make the live SaaS production-grade.

### Priority Fix Order
1. **Pack 1 — Reliability & Security (remaining items):** Chunked 16 MB upload guard, audio magic-byte validation, daily per-user AI quota, thread-safe `requests.Session` + cooldown lock in `translator_service.py`, remove ~115 KB of unused legacy files. *(Supabase indexes, `.limit(200)`, bounded LRU `translation_cache`, RLS + `service_role` grants, and `increment_rate_limit` RPC lockdown are already done.)*
2. **Pack 2 — AI Quality & Resilience:** Smart Groq routing (`8B` fast vs `70B` for grammar/shlokas), `response_format: json_object`, 2-strike cooldown, NVIDIA/xAI `max_tokens` parity, proper `429`/`503` Gemini error responses.
3. **Pack 3 — Business, SEO & UI/UX Polish:** Remove duplicate workspace top pills, unify warm terracotta palette across landing + workspace, add `sitemap.ts` / `robots.ts` / per-page metadata, IST timezone streak support, privacy-friendly analytics, account deletion flow, and dedicated scripture detail pages.

---

## 1. Senior Developer Review

| Severity | Issue | Location | Fix |
|---|---|---|---|
| **Resolved** | ~~**No DB indexes & unbounded queries/cache**~~ | `backend/supabase_schema.sql`, `backend/services/db_service.py` | Fixed in Supabase migration (`aeb8140`): added `idx_attempts_user_created`, `idx_translations_user_created`, `idx_rate_limits_expires`, `.limit(200)` on progress/history, and bounded `OrderedDict` LRU `_translation_cache` (200 entries). |
| **Medium** | **Shared `requests.Session()` across worker threads** | `backend/services/translator_service.py` | `SupabaseClient` now uses per-thread sessions via `threading.local()`, **but** `translator_service.py` still shares one `requests.Session()`. Move it to `threading.local()` and wrap `self._model_cooldowns` with a `threading.Lock`. |
| **Medium** | **~115 KB of dead/unused frontend files** | `frontend/src/styles/style.css` (70.5 KB), `frontend/src/styles/varnamala.css` (32.5 KB), `frontend/src/components/DiagnosticModal.tsx` (12.5 KB) | None of these files are imported anywhere (Dashboard uses its own inline modal). Delete them to reduce clutter and maintenance confusion. |
| **Low** | **Streak & Today's Goal computed in UTC** | `backend/services/db_service.py` (lines 521–542) | A learner practicing at 1:00 AM IST is counted on *yesterday*. Support a user timezone preference (defaulting to `Asia/Kolkata` / IST or client offset). |
| **Low** | **`admin_set_setting` payload vs defaults mismatch** | `backend/routers/admin.py` | `_DEFAULT_SETTINGS` uses bare booleans (`False`/`True`), while `SettingUpdateRequest.value` requires a JSON object (`dict[str, Any]`). Normalize both to one consistent shape when wiring maintenance/signup toggles. |
| **Low** | **Per-request `is_user_suspended` Supabase GET** | `backend/services/auth_service.py`, `db_service.py` | Immediate suspension works cleanly, adding 1 lightweight `GET` on `users` per authenticated request. Optionally add a short 15–30s TTL cache later as traffic grows. |
| **Low** | **Inline `import time` inside methods** | `backend/services/translator_service.py` (lines 332, 340) | Move `import time` to module top-level imports. |
| **Low** | **Unstaged deleted docs in git** | `AUDIT_REPORT.md`, `MIGRATION_PLAN.md`, `TRANSLATOR_PLAN.md` | Either commit the deletions intentionally or restore them so `git status` stays clean. |

---

## 2. Cybersecurity Expert Review

| Risk | Issue | Location | Fix |
|---|---|---|---|
| **High** | **Full upload buffered into RAM before size check** | `backend/main.py` (lines 326–331, 525–530, 717–722) | `await audio.read()` loads the entire uploaded file into memory *before* checking `> 16 MB`. A single oversized upload could OOM Render's 512 MB container. Read uploads in chunks (e.g., 1 MB) and abort with `413` as soon as the limit is exceeded. |
| **Medium** | **No daily per-user AI quota** | `backend/main.py` (lines 298, 496, 660) | Per-minute rate limits (`15–20/min`) still allow 20,000+ AI requests/day from one abusive account. Add a daily cap per verified `uid` (e.g., 100 translations/day, 50 audio analyses/day) using the Supabase `increment_rate_limit` RPC counters in `rate_limiter.py`. |
| **Medium** | **Missing rate limits on DB-backed & Panchang endpoints** | `backend/main.py` (lines 274–420), `frontend/src/app/api/panchang/route.ts` | Add generous rate limits (e.g., 60 req/min) on `/api/profile`, `/api/progress`, `/api/translate/history`, and `/api/panchang` to prevent automated scraping. |
| **Medium** | **Extension-only upload validation (no magic bytes)** | `backend/main.py` (lines 51–56) | Renamed non-audio files with `.wav`/`.webm` pass validation and reach `ffmpeg`/Groq. Check file signature bytes (`RIFF`, `OggS`, `\x1aE\xdf\xa3`, `ID3`/`\xff\xfb`, `ftyp`) before saving. |
| **Low** | **Rotate pasted `sb_secret_` key & clean up downloaded JSON** | Supabase / Render / `Downloads/` | Rotate the `sb_secret_...` key pasted in chat and update `backend/.env` + Render. After adding `FIREBASE_SERVICE_ACCOUNT_JSON` to Render, delete the `.json` file from `Downloads/`. |
| **Low** | **Missing HSTS & CSP headers** | `backend/main.py` (lines 130–141), `frontend/next.config.ts` | Add `Strict-Transport-Security` on HTTPS backend responses and a baseline `Content-Security-Policy` via `next.config.ts` `headers()`. |

### Security Strengths Already Verified
- Cryptographic Firebase ID token verification against `FIREBASE_PROJECT_ID` (`backend/services/auth_service.py`).
- Fail-closed Admin RBAC (`require_admin` checks `email_verified=True`, live Supabase `users.role == 'admin'`, `503` if offline), immediate `is_suspended` blocking (`403 ACCOUNT_SUSPENDED`), self-lockout & last-admin guards, and append-only `admin_audit_logs` (`UPDATE`/`DELETE` revoked from `service_role`).
- Strict per-user `uid` authorization (`403`) on progress, attempts, and translation history.
- Strict `audio_token` path-traversal checks and user-tag binding (`_resolve_upload_token`).
- Supabase Row Level Security (RLS) enabled on all 9 tables; explicit `service_role` grants applied; `increment_rate_limit` RPC revoked from `public`, `anon`, and `authenticated`.
- Modern `sb_secret_` key sent strictly in `apikey` header (never `Authorization: Bearer`), backend-only; Firebase Admin credentials loaded strictly backend-only.
- `Cache-Control: no-store` on private and `/api/admin*` endpoints, `X-Robots-Tag: noindex, nofollow` on `/admin/:path*`, and `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Zero `innerHTML` / `dangerouslySetInnerHTML` XSS sinks across `frontend/src`.
- CORS `ALLOWED_ORIGINS` trailing-slash normalization (fixed in `76f9f07`).

---

## 3. Business Owner Review

| Priority | Gap | Impact | Recommended Action |
|---|---|---|---|
| **High** | **No product analytics / funnel tracking** | Zero visibility into landing conversion, DAU, retention, or top features | Add privacy-friendly analytics (Vercel Analytics or PostHog free tier) and track `signup`, `practice_completed`, `free_mode_completed`, `translation_done`, and `panchang_viewed`. |
| **High** | **Missing SEO & social share metadata** | No `sitemap.ts`, `robots.ts`, Open Graph cards, or unique page titles/descriptions | Add `frontend/src/app/sitemap.ts`, `robots.ts`, `opengraph-image`, and page-specific metadata for `/alphabet`, `/learn`, `/panchang`, and `/scriptures`. |
| **Medium** | **Render Free cold starts (30–60s)** | First visitor after 15 min idle may bounce on slow first API call | Keep `/api/warmup` edge caching active now; move Render to an always-on instance once daily users grow. |
| **Medium** | **No contact/support channel or account deletion** | Needed for learner trust and future app store / SaaS compliance | Add a contact email/feedback link in `/privacy` and `/terms`, plus a **Delete My Account** option inside `/profile`. |

---

## 4. AI Developer Review

| Priority | Issue | Location | Fix |
|---|---|---|---|
| **High** | **One-size-fits-all Groq 8B model** | `backend/services/translator_service.py` (lines 947–952) | `llama-3.1-8b-instant` is very fast (~1s) for simple sentences, but weaker on complex Sanskrit Sandhi/Vibhakti. Auto-route `include_grammar=True` or `source_language == "sanskrit"` (shlokas) to `llama-3.3-70b-versatile`. |
| **Medium** | **Missing `response_format: {"type": "json_object"}`** | `backend/services/translator_service.py` (`_call_openai_compatible`) | Currently relies on prompt compliance + regex JSON extraction. Adding `response_format` (with safe fallback for providers that reject it) lowers malformed JSON errors and wasted cooldown retries. |
| **Medium** | **Single-strike 5-minute model cooldown** | `backend/services/translator_service.py` (lines 339–341, 932–939) | One transient timeout knocks out the fastest model for 300s. Require **2 consecutive failures** (or immediate cooldown only on `429`/`404`). |
| **Medium** | **Generic `500` on Gemini `429`/`503` errors** | `backend/main.py` (line 541) & `backend/services/gemini_service.py` | With `DEMO_MODE=false` on Render, rate limits return a generic `500 "Transcription failed."` Surface `429`/`503` with a clear retry message so users know to try again shortly. |
| **Low** | **Optional NVIDIA/xAI branch caps `max_tokens=512`** | `backend/services/translator_service.py` (line 1011) | Reuse the same `256 / 512 / 900` sizing helper used by Groq/OpenRouter. |
| **Low** | **Synchronous `time.sleep` in Gemini retries** | `backend/services/gemini_service.py` (line 427) | Blocks a worker thread during `429`/`503` backoff. Acceptable at low traffic; consider shorter retry caps or async backoff at scale. |

---

## 5. UI/UX Developer Review

| Priority | Issue | Location | Fix |
|---|---|---|---|
| **Medium** | **Duplicate workspace navigation** | `frontend/src/components/WorkspaceGuard.tsx` | `Dashboard`, `Practice`, `Free Mode`, `Translator`, and `Profile` appear in both the top pill bar **and** the left collapsible sidebar. Remove the duplicate top pills and show the current page title or quick search instead. |
| **Medium** | **Two visual palettes (Landing vs Workspace)** | `frontend/src/styles/landing.css` vs `vaani-ui.css` | Landing uses `#F8F6F1` ivory + `#D96B32` terracotta + flat hairline rules; Workspace uses `#f7f4f1` + `#f97316` orange + softer shadows. Unify tokens into one cohesive design system. |
| **Low** | **Keep `Rozha One` for display sizes only** | `frontend/src/app/globals.css`, `vaani-ui.css` | `Rozha One` looks sculptural at `> 28px`, but use `Noto Sans Devanagari` for small UI text (`< 16px`) so thin strokes stay crisp and legible. |
| **Low** | **Cold-start error recovery UX** | `frontend/src/lib/api.ts` (lines 31–40) | Add a clear inline **“Wake Server & Retry”** action when a fetch fails during Render boot instead of a dead-end error string. |

---

## 6. Everyday User Review

1. **Pronunciation Audio Quality (Biggest Learner Impact):**
   - Without Bhashini neural TTS credentials configured, `Listen` falls back to the device's Hindi (`hi-IN`) voice, which often drops final vowels (schwa deletion) and blurs `श`/`ष`. Adding pre-recorded native audio clips for the 46 letters and core minimal pairs (or configuring Bhashini TTS) will dramatically improve learner trust.
2. **Scripture Tree Depth:**
   - Currently clicking `4 Vedas`, `108 Upanishads`, or `18 Mahapuranas` displays a summary panel. Adding dedicated drill-down pages for each category is the highest-value next content feature.
3. **Translator Transparency:**
   - Show a subtle badge when fallback occurs (e.g., `Groq` vs `OpenRouter`) plus an inline **Retry** button on temporary provider rate limits.
4. **What Already Works Great:**
   - Fast Groq-powered translation with on-demand grammar breakdown.
   - Instant zero-mic **Sample Audio** in Practice Mode and Free Mode.
   - Live astronomical Hindu Calendar (Panchang) with Purnimanta/Amanta switching.
   - Clean, flush-left collapsible workspace sidebar.

---

## Action Checklist

- [x] **Supabase Migration (`aeb8140` + `a1b0ccd`)**
  - [x] Replace MongoDB with Supabase (PostgreSQL via PostgREST), keeping Firebase Auth untouched
  - [x] Add indexes (`attempts`, `translations`, `rate_limits`), `.limit(200)` on progress/history, and bounded 200-entry LRU `_translation_cache`
  - [x] Enable RLS, lock down `increment_rate_limit` RPC, and push explicit `service_role` grants (`a1b0ccd`)
  - [x] Support modern `sb_secret_` keys (`apikey` header only) + per-thread `requests.Session()` in `SupabaseClient`
  - [x] Update `README.md` & `backend/.env.example` to Supabase (`a1b0ccd`) and seed live Supabase (`56` sounds, `32` practice items)
- [x] **Admin Profile & Control Panel (`ab9ee88` + `de0aa46` + `5b8b893`)**
  - [x] Add `role`, `is_suspended`, append-only `admin_audit_logs`, and `app_settings` to Supabase schema
  - [x] Implement fail-closed `require_admin`, `is_suspended` enforcement, `/api/admin/*` router, and `firebase_admin_service.py`
  - [x] Build `/admin` UI (Overview, Users, Content, Activity, Audit) and verify `42/42` backend tests + `next build`
  - [x] Clean up workspace sidebar (`de0aa46`), hide desktop hamburger button, and hide public Navbar/Footer on `/admin` (`5b8b893`)
  - [x] Add `FIREBASE_SERVICE_ACCOUNT_JSON` (base64) to local `backend/.env`
  - [ ] Add `FIREBASE_SERVICE_ACCOUNT_JSON` to Render Environment Variables and delete the `.json` file from `Downloads/`
  - [ ] Rotate the `sb_secret_` key in Supabase and update `backend/.env` + Render
- [x] **Pack 1 (Reliability & Security)** (`c9d8272`, `e9ab60e`, `07d98bf`, `655cc8e`)
  - [x] Chunked 16 MB upload reader (`e9ab60e`) + audio magic-byte validation with MP3 sync word check (`07d98bf`)
  - [x] Daily per-user AI quota (`50` analyze, `50` free, `100` translate, `100` STT) + rate limits on DB/Panchang routes (`07d98bf`)
  - [x] Thread-local `requests.Session` + `threading.Lock` on cooldowns + top-level `import time` (`c9d8272`)
  - [x] Delete unused `style.css`, `varnamala.css`, `DiagnosticModal.tsx` (`c9d8272`)
  - [x] HSTS on HTTPS backend responses + baseline CSP headers in `next.config.ts` (`655cc8e`)
- [x] **Pack 2 (AI Quality & Speed)** (`be5489f`, `c31af21`)
  - [x] Switch defaults to live fast models (`qwen/qwen3.8-27b` + `openai/gpt-oss-120b`/`20b`, OpenRouter `nemotron-3.5-lightning:free`) (`be5489f`)
  - [x] Auto-route `include_grammar=True` / Sanskrit shlokas to strongest Groq model (`openai/gpt-oss-120b`) (`c31af21`)
  - [x] Add `response_format: {"type": "json_object"}` with graceful fallback (`c31af21`)
  - [x] Require 2 consecutive failures before 5-minute cooldown (immediate on `429`/`404`) (`c31af21`)
  - [x] Reuse `256 / 512 / 900` `max_tokens` helper in NVIDIA/xAI path (`c31af21`)
  - [x] Return clear `429`/`503` messages when Gemini is busy (`c31af21`)
- [ ] **Pack 3 (Product, SEO & UI/UX)**
  - [x] Remove duplicate top pills in `WorkspaceGuard.tsx` (`961274a`)
  - [x] Unify terracotta palette tokens between landing and workspace (`961274a`)
  - [x] Add `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, and root/legal SEO metadata (`f30792b`)
  - [x] Add IST timezone option for streaks & daily goal (`27789d8`)
  - [x] Add contact/support info in `/privacy` and `/terms` (`f30792b`)
  - [x] Add translator provider/fallback badge + inline **Retry** button (`translator/page.tsx`)
  - [ ] Add self-service **Delete My Account** flow in `/profile`
  - [ ] Add cold-start **Wake Server & Retry** button UI
  - [ ] Add `@vercel/analytics` product tracking
  - [ ] Add dedicated drill-down pages for Scripture Tree nodes
