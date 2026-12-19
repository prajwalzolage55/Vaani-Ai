# Vaani AI – Multilingual Sanskrit Translator (Analysis & Plan)

**Goal:** Add a dedicated **English / Hindi / Marathi -> Sanskrit Translator** (with voice input, Devanagari output, spoken Sanskrit audio, optional grammar/word meanings, and personal history) inside Vaani AI — **without using any extra Gemini API calls.**

---

## 1. Is This Possible?

**Yes — 100% possible**, and it fits cleanly into Vaani AI's existing **Next.js (`frontend/`) + FastAPI (`backend/`)** setup while leaving existing Practice Mode and Free Mode Gemini usage completely untouched.

### 3 Practical Things to Know Upfront
1. **Free translation models have usage caps & occasional grammar slips:**
   - **OpenRouter's free models (`$0`)** work well for everyday translations, though free endpoints can throttle during busy hours and general AI models can occasionally slip on rare Sanskrit grammar (*Sandhi* / verb endings). Adding clear examples in our instructions, automatic backup models, and a model switcher solves this smoothly.
2. **Grok (xAI) is NOT permanently free; NVIDIA NIM is free to test:**
   - **NVIDIA NIM** provides free rate-limited developer access (`build.nvidia.com`, no credit card needed to test).
   - **Grok (xAI)** charges per API usage unless promotional credits are attached. Keeping Grok optional (disabled unless an API key is provided) keeps costs at `$0`.
3. **True Sanskrit Voice (Text-to-Speech) needs careful provider choice:**
   - Standard browser and Microsoft voices usually offer **Hindi** rather than **Sanskrit**, and Hindi voices sometimes clip the final `"a"` vowel sound in Sanskrit words.
   - True Sanskrit voices are supported by **Bhashini** (Government of India's free developer AI portal) or **Sarvam AI** (free starter trial credits), with a safe browser voice fallback whenever no TTS key is configured yet.

---

## 2. Provider Architecture (Zero Gemini Usage)

| Capability | Primary / Free Choice | Optional Backups | Notes |
| --- | --- | --- | --- |
| **Text Translation** *(English, Hindi, Marathi -> Sanskrit)* | **OpenRouter** (`:free` models such as Qwen / Llama / Nemotron or `openrouter/free`) | **NVIDIA NIM** (free dev tier), **Grok (xAI)** (optional paid key) | Separate OpenAI-compatible client in `backend/`. Supports switching models to test translation quality and automatic fallback on rate limits. |
| **Voice Input** *(Speech-to-Text + Auto Language Detect)* | **Groq Whisper** (`whisper-large-v3` free tier) | Browser fallback warning / retry | Understands English, Hindi, and Marathi automatically (~20 requests/min, ~2,000/day free). **Never calls Gemini.** |
| **Sanskrit Audio Output** *(Text-to-Speech)* | **Bhashini** (free portal keys) or **Sarvam AI** (trial credits) | Safe browser speech synthesis fallback | Speaks Devanagari Sanskrit accurately with Replay support. |
| **Caching & History** | **MongoDB** (already in Vaani AI) + memory fallback | Same pattern as Practice & Dashboard | Caches identical phrases to save free API quota; saves each user's translation history privately behind Firebase Auth. |

---

## 3. What We Will Provide Inside Vaani AI

Signed-in learners will get a new **Translator** section right inside the left **Workspace Sidebar** (`/translator`), keeping the public top navigation bar clean and matching Vaani AI's saffron/cream/Devanagari theme:

1. **Multilingual Input + Mic Button:**
   - Type in **English, Hindi, or Marathi**, or tap **Speak** to record voice -> automatically detects language and converts speech to text before translating.
2. **Sanskrit Output Card:**
   - Clear **Devanagari** translation alongside an optional **IAST Roman reading guide**.
3. **Quick Action Controls:**
   - **Listen / Replay** spoken Sanskrit audio, **Copy**, **Clear**, and **Share**.
   - Optional **"Practice Saying This"** shortcut to send a translated Sanskrit phrase straight into **Free Mode** for pronunciation feedback.
4. **Optional Grammar & Word Meanings Toggle:**
   - Expandable card (*Padārtha* word-by-word meanings + simple grammar notes), off by default so everyday translations stay fast and lightweight on API limits.
5. **Model Tester & Graceful Fallbacks:**
   - Option to test/compare supported free models, plus clear loading states, caching, per-user rate limiting, and friendly rate-limit/error notices.
6. **Personal Translation History:**
   - Private per-user history saved via Firebase ID token checks, with one-click reuse, replay, or delete.

---

## 4. Phased Implementation Roadmap

### Phase 1 — Backend Translator Module (`backend/`)
- Add separate config keys in `backend/config.py` and `backend/.env.example`:
  - `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`, `OPENROUTER_FALLBACK_MODELS`
  - `GROQ_API_KEY`, `GROQ_STT_MODEL`
  - Optional: `NVIDIA_API_KEY`, `XAI_API_KEY`, `BHASHINI_*` / `SARVAM_API_KEY`
- Build modular `backend/services/translator_service.py` (completely isolated from `gemini_service.py`):
  - Provider abstraction (`OpenRouter` primary, `NVIDIA NIM` & `Grok` optional)
  - Phrase translation cache (in-memory + MongoDB)
  - Groq Whisper Speech-to-Text helper with language auto-detection + temp audio cleanup
  - TTS audio synthesis helper (Bhashini / Sarvam with graceful browser fallback flag)
- Add protected FastAPI routes in `backend/main.py` (Firebase auth + per-user rate limits):
  - `POST /api/translate` (text translation + optional grammar breakdown)
  - `POST /api/translate/stt` (audio upload -> detected language + transcript)
  - `POST /api/translate/tts` (Sanskrit Devanagari -> spoken audio)
  - `GET /api/translate/models` (available models/providers cleanly masked—no keys exposed)
  - `GET /api/translate/history` & `DELETE /api/translate/history/{id}` (plus clear all)

### Phase 2 — Frontend Translator Studio (`frontend/`)
- Add **Translator** navigation link in `frontend/src/components/WorkspaceSidebar.tsx`.
- Add translator API client helpers & types (`frontend/src/lib/api.ts`, `frontend/src/types/vaani.ts`).
- Build `frontend/src/app/(workspace)/translator/page.tsx`:
  - Language selector (`Auto / English / Hindi / Marathi`) + Model tester selector
  - Voice recorder button using existing `useAudioRecorder` hook
  - Output card (Devanagari, IAST, Listen/Replay, Copy, Clear, Share)
  - Collapsible Grammar & Word Meanings drawer
  - History sidebar/list with reuse & delete controls

### Phase 3 — Security, Caching & Automated Tests
- Verify zero API keys leak to `frontend/` and zero calls reach `gemini_service.py`.
- Verify `401` unauthenticated rejection, `403` cross-user history isolation, audio extension/size limits (`16 MB`), temp file cleanup, and `429` rate limiting via `pytest`.
- Run `npm run lint` and `npm run build` in `frontend/` and test full UI flow locally.

---

## 5. Pending Choice Before Starting

Choose how you want **Sanskrit spoken audio (TTS)** handled first:
- **Option A (Recommended to start fast):** Support **Bhashini** (free Indian Govt API once you add keys) + automatic **browser speech fallback** right away so everything works immediately with zero extra signups.
- **Option B:** Connect **Sarvam AI** (`SARVAM_API_KEY`, uses free starter credits) for higher-quality neural Sanskrit/Indic voice output right away.
