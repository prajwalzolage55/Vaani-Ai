"""
Independent Multilingual Sanskrit Translator Service for VaaniAI.
Supports English, Hindi, and Marathi -> Sanskrit (Devanagari) translation,
separate Groq Whisper Speech-to-Text, and Option-A Sanskrit Text-to-Speech
(Bhashini neural TTS when configured + safe browser voice fallback).

Strictly isolated from gemini_service.py and GEMINI_API_KEY.
"""

import base64
import hashlib
import json
import logging
import re
import threading
import time
from collections import OrderedDict
from pathlib import Path
from typing import Any

import requests

from config import Config

logger = logging.getLogger("vaaniai.translator")

GROQ_MODELS = [
    {"id": "llama-3.1-8b-instant", "label": "Llama 3.1 8B Instant (Groq, fast)"},
    {"id": "llama-3.3-70b-versatile", "label": "Llama 3.3 70B Versatile (Groq)"},
    {"id": "gemma2-9b-it", "label": "Gemma 2 9B IT (Groq)"},
]

OPENROUTER_MODELS = [
    {"id": "openrouter/free", "label": "OpenRouter Auto Free Router"},
    {"id": "google/gemma-4-26b-a4b-it:free", "label": "Gemma 4 26B A4B (Free, efficient)"},
    {"id": "google/gemma-4-31b-it:free", "label": "Gemma 4 31B IT (Free, multilingual)"},
]

NVIDIA_MODELS = [
    {"id": "nvidia/nemotron-3-ultra-550b-a55b", "label": "Nemotron 3 Ultra 550B (NVIDIA NIM)"},
    {"id": "minimaxai/minimax-m3.1-flash", "label": "MiniMax M3.1 Flash (NVIDIA NIM • Fast)"},
]

LANGUAGE_LABELS = {
    "auto": "Auto-Detect",
    "english": "English",
    "hindi": "Hindi",
    "marathi": "Marathi",
    "sanskrit": "Sanskrit",
}

LANGUAGE_ISO_MAP = {
    "english": "en",
    "en": "en",
    "hindi": "hi",
    "hi": "hi",
    "marathi": "mr",
    "mr": "mr",
    "sanskrit": "sa",
    "sa": "sa",
}

LANGUAGE_NORMALIZE_MAP = {
    "auto": "auto",
    "en": "english",
    "english": "english",
    "hi": "hindi",
    "hindi": "hindi",
    "mr": "marathi",
    "marathi": "marathi",
    "sa": "sanskrit",
    "sanskrit": "sanskrit",
}

VALID_TARGET_LANGUAGES = {"sanskrit", "english", "hindi", "marathi"}

# Built-in fallback corpus for demo/offline evaluation when keys aren't supplied or DEMO_MODE=true
DEMO_TRANSLATIONS = [
    {
        "matches": ("good morning", "hello", "namaste", "सुप्रभात", "नमस्ते", "शुभ सकाळ", "नमस्कार"),
        "detected_language": "english",
        "sanskrit_text": "सुप्रभातम्। भवतः दिनं शुभं भवतु।",
        "transliteration": "Suprabhātam. Bhavataḥ dinaṃ śubhaṃ bhavatu.",
        "word_meanings": [
            {"word": "सुप्रभातम्", "meaning": "Good morning", "role": "Noun (Neuter Nom. Sg.)"},
            {"word": "भवतः", "meaning": "Your (respectful)", "role": "Pronoun (Gen. Sg.)"},
            {"word": "दिनम्", "meaning": "Day", "role": "Noun (Neuter Nom. Sg.)"},
            {"word": "शुभम्", "meaning": "Auspicious / Good", "role": "Adjective"},
            {"word": "भवतु", "meaning": "May it be", "role": "Verb (भू, Imperative Loṭ 3rd Sg.)"},
        ],
        "grammar_note": "Uses respectful second-person 'भवतः' (your) with imperative 'भवतु' (may it become).",
    },
    {
        "matches": ("what is your name", "आपका नाम क्या है", "तुझे नाव काय आहे", "तुमचे नाव काय"),
        "detected_language": "english",
        "sanskrit_text": "भवतः नाम किम् अस्ति?",
        "transliteration": "Bhavataḥ nāma kim asti?",
        "word_meanings": [
            {"word": "भवतः", "meaning": "Your (masculine/respectful)", "role": "Pronoun (Gen. Sg.)"},
            {"word": "नाम", "meaning": "Name", "role": "Noun (Neuter Nom. Sg.)"},
            {"word": "किम्", "meaning": "What", "role": "Interrogative Pronoun"},
            {"word": "अस्ति", "meaning": "Is", "role": "Verb (अस्, Present Laṭ 3rd Sg.)"},
        ],
        "grammar_note": "Standard polite Sanskrit question. For addressing a woman respectfully, replace 'भवतः' with 'भवत्याः'.",
    },
    {
        "matches": ("knowledge gives humility", "विद्या विनय देती है", "विद्या नम्रता देते", "truth triumphs", "सत्य की जीत होती है"),
        "detected_language": "hindi",
        "sanskrit_text": "विद्या ददाति विनयम्।",
        "transliteration": "Vidyā dadāti vinayam.",
        "word_meanings": [
            {"word": "विद्या", "meaning": "Knowledge / Learning", "role": "Noun (Fem. Nom. Sg.)"},
            {"word": "ददाति", "meaning": "Gives / Bestows", "role": "Verb (दा, Present 3rd Sg.)"},
            {"word": "विनयम्", "meaning": "Humility / Discipline", "role": "Noun (Masc. Acc. Sg.)"},
        ],
        "grammar_note": "Classical Hitopadeśa maxim: subject 'विद्या' (nominative) + transitive verb 'ददाति' + object 'विनयम्' (accusative).",
    },
    {
        "matches": ("i am learning sanskrit", "मैं संस्कृत सीख रहा हूँ", "मी संस्कृत शिकत आहे"),
        "detected_language": "marathi",
        "sanskrit_text": "अहं संस्कृतं पठामि।",
        "transliteration": "Ahaṃ saṃskṛtaṃ paṭhāmi.",
        "word_meanings": [
            {"word": "अहम्", "meaning": "I", "role": "Pronoun (1st Person Nom. Sg.)"},
            {"word": "संस्कृतम्", "meaning": "Sanskrit", "role": "Noun (Neuter Acc. Sg.)"},
            {"word": "पठामि", "meaning": "Learn / Study / Read", "role": "Verb (पठ्, Present Laṭ 1st Sg.)"},
        ],
        "grammar_note": "First-person singular verb ending '-आमि' always agrees with 'अहम्'. Notice Anusvāra (ं) before consonants.",
    },
]

DEMO_STT_SAMPLES = [
    {"text": "I am learning Sanskrit today.", "language": "english"},
    {"text": "मैं आज संस्कृत सीख रहा हूँ।", "language": "hindi"},
    {"text": "मी आज संस्कृत शिकत आहे.", "language": "marathi"},
    {"text": "विद्या ददाति विनयम्।", "language": "sanskrit"},
]

DEMO_FROM_SANSKRIT = [
    {
        "matches": ("विद्या ददाति विनयम्", "vidya dadati vinayam"),
        "transliteration": "Vidyā dadāti vinayam.",
        "translations": {
            "english": "Knowledge gives humility.",
            "hindi": "विद्या विनय (नम्रता) देती है।",
            "marathi": "विद्या नम्रता (विनय) देते.",
        },
        "word_meanings": {
            "english": [
                {"word": "विद्या", "meaning": "Knowledge / Learning", "role": "Fem. Nom. Sg."},
                {"word": "ददाति", "meaning": "Gives / Bestows", "role": "Verb (दा, Present 3rd Sg.)"},
                {"word": "विनयम्", "meaning": "Humility / Discipline", "role": "Masc. Acc. Sg."},
            ],
            "hindi": [
                {"word": "विद्या", "meaning": "ज्ञान / शिक्षा", "role": "स्त्रीलिंग प्रथमा एकवचन"},
                {"word": "ददाति", "meaning": "देती है", "role": "धातु 'दा', लट् लकार"},
                {"word": "विनयम्", "meaning": "विनम्रता / अनुशासन", "role": "पुल्लिंग द्वितीया एकवचन"},
            ],
            "marathi": [
                {"word": "विद्या", "meaning": "ज्ञान / शिक्षण", "role": "स्त्रीलिंग प्रथमा एकवचन"},
                {"word": "ददाति", "meaning": "देते", "role": "धातु 'दा', लट् लकार"},
                {"word": "विनयम्", "meaning": "नम्रता / शिस्त", "role": "पुल्लिंग द्वितीया एकवचन"},
            ],
        },
        "grammar_note": "Classical Hitopadeśa verse: 'विद्या' is the subject in Nominative (Prathamā) governing 'ददाति' and accusative object 'विनयम्'.",
    },
    {
        "matches": ("सत्यमेव जयते", "satyameva jayate"),
        "transliteration": "Satyameva jayate.",
        "translations": {
            "english": "Truth alone triumphs.",
            "hindi": "सत्य की ही विजय होती है।",
            "marathi": "सत्याचाच नेहमी विजय होतो.",
        },
        "word_meanings": {
            "english": [
                {"word": "सत्यम्", "meaning": "Truth", "role": "Neuter Nom. Sg."},
                {"word": "एव", "meaning": "Alone / Only", "role": "Indeclinable (Avyaya)"},
                {"word": "जयते", "meaning": "Triumphs / Prevails", "role": "Verb (जि, Ātmanepada)"},
            ],
            "hindi": [
                {"word": "सत्यम्", "meaning": "सत्य", "role": "नपुंसकलिंग प्रथमा एकवचन"},
                {"word": "एव", "meaning": "ही / केवल", "role": "अव्यय"},
                {"word": "जयते", "meaning": "जीतता है", "role": "धातु 'जि', आत्मनेपद"},
            ],
            "marathi": [
                {"word": "सत्यम्", "meaning": "सत्य", "role": "नपुंसकलिंग प्रथमा एकवचन"},
                {"word": "एव", "meaning": "च / केवळ", "role": "अव्यय"},
                {"word": "जयते", "meaning": "विजयी होते", "role": "धातु 'जि', आत्मनेपद"},
            ],
        },
        "grammar_note": "From Muṇḍaka Upaniṣad 3.1.6: Sandhi combines 'सत्यम् + एव' -> 'सत्यमेव'.",
    },
    {
        "matches": ("अहं संस्कृतं पठामि", "संस्कृतम्"),
        "transliteration": "Ahaṃ saṃskṛtaṃ paṭhāmi.",
        "translations": {
            "english": "I study / learn Sanskrit.",
            "hindi": "मैं संस्कृत पढ़ता / सीखता हूँ।",
            "marathi": "मी संस्कृत शिकतो / वाचतो.",
        },
        "word_meanings": {
            "english": [
                {"word": "अहम्", "meaning": "I", "role": "1st Person Nom. Sg."},
                {"word": "संस्कृतम्", "meaning": "Sanskrit", "role": "Neuter Acc. Sg."},
                {"word": "पठामि", "meaning": "Read / Study", "role": "Verb (पठ्, Present 1st Sg.)"},
            ],
            "hindi": [
                {"word": "अहम्", "meaning": "मैं", "role": "उत्तम पुरुष एकवचन"},
                {"word": "संस्कृतम्", "meaning": "संस्कृत", "role": "द्वितीया एकवचन"},
                {"word": "पठामि", "meaning": "पढ़ता हूँ", "role": "लट् लकार उत्तम पुरुष"},
            ],
            "marathi": [
                {"word": "अहम्", "meaning": "मी", "role": "उत्तम पुरुष एकवचन"},
                {"word": "संस्कृतम्", "meaning": "संस्कृत", "role": "द्वितीया एकवचन"},
                {"word": "पठामि", "meaning": "वाचतो / शिकतो", "role": "लट् लकार उत्तम पुरुष"},
            ],
        },
        "grammar_note": "1st-person subject 'अहम्' always pairs with verb ending '-आमि' (पठामि).",
    },
]


class TranslatorError(Exception):
    """Domain error with HTTP status code for graceful API responses."""

    def __init__(self, message: str, status_code: int = 502, code: str = "TRANSLATOR_ERROR"):
        super().__init__(message)
        self.status_code = status_code
        self.code = code


class TranslatorService:
    """Modular multilingual -> Sanskrit translator isolated from Gemini."""

    def __init__(self):
        self._translation_cache: OrderedDict[str, dict[str, Any]] = OrderedDict()
        self._tts_cache: OrderedDict[str, dict[str, Any]] = OrderedDict()
        self._max_cache_entries = 200
        # Per-thread HTTP sessions reuse connections without sharing a Session
        # across FastAPI worker threads; lock protects the shared cooldown map.
        self._local = threading.local()
        self._model_cooldowns: dict[str, float] = {}
        self._model_failures: dict[str, int] = {}
        self._cooldown_lock = threading.Lock()
        self._model_cooldown_seconds = 300
        self._cooldown_failure_threshold = 2

    @property
    def _http(self) -> requests.Session:
        session = getattr(self._local, "session", None)
        if session is None:
            session = requests.Session()
            self._local.session = session
        return session

    # ---------------------------------------------------------
    # Provider & Model Metadata (No API keys exposed)
    # ---------------------------------------------------------
    def get_available_options(self) -> dict[str, Any]:
        """Return safe provider, model, STT, and TTS capabilities for UI controls."""
        groq_models = list(GROQ_MODELS)
        if Config.GROQ_TRANSLATE_MODEL and not any(m["id"] == Config.GROQ_TRANSLATE_MODEL for m in groq_models):
            groq_models.insert(0, {"id": Config.GROQ_TRANSLATE_MODEL, "label": f"{Config.GROQ_TRANSLATE_MODEL} (Groq)"})

        openrouter_models = list(OPENROUTER_MODELS)
        if Config.OPENROUTER_MODEL and not any(m["id"] == Config.OPENROUTER_MODEL for m in openrouter_models):
            openrouter_models.insert(0, {"id": Config.OPENROUTER_MODEL, "label": Config.OPENROUTER_MODEL})

        bhashini_configured = bool(
            (Config.BHASHINI_INFERENCE_KEY or Config.BHASHINI_API_KEY) and Config.BHASHINI_USER_ID
        ) or bool(Config.BHASHINI_INFERENCE_KEY)

        nvidia_models = list(NVIDIA_MODELS)
        if Config.NVIDIA_MODEL and not any(m["id"] == Config.NVIDIA_MODEL for m in nvidia_models):
            nvidia_models.insert(0, {"id": Config.NVIDIA_MODEL, "label": f"{Config.NVIDIA_MODEL} (NVIDIA NIM)"})

        return {
            "providers": [
                {
                    "id": "groq",
                    "name": "Groq (Fast, recommended)",
                    "configured": bool(Config.GROQ_API_KEY),
                    "default_model": Config.GROQ_TRANSLATE_MODEL,
                    "models": groq_models,
                    "optional": False,
                },
                {
                    "id": "openrouter",
                    "name": "OpenRouter (Backup)",
                    "configured": bool(Config.OPENROUTER_API_KEY),
                    "default_model": Config.OPENROUTER_MODEL,
                    "models": openrouter_models,
                    "optional": True,
                },
                {
                    "id": "nvidia",
                    "name": "NVIDIA NIM (Optional)",
                    "configured": bool(Config.NVIDIA_API_KEY),
                    "default_model": Config.NVIDIA_MODEL,
                    "models": nvidia_models,
                    "optional": True,
                },
                {
                    "id": "xai",
                    "name": "Grok / xAI (Optional)",
                    "configured": bool(Config.XAI_API_KEY),
                    "default_model": Config.XAI_MODEL,
                    "models": [{"id": Config.XAI_MODEL, "label": f"{Config.XAI_MODEL} (xAI Grok)"}],
                    "optional": True,
                },
            ],
            "stt": {
                "provider": "groq-whisper",
                "model": Config.GROQ_STT_MODEL,
                "configured": bool(Config.GROQ_API_KEY),
            },
            "tts": {
                "provider": "bhashini" if bhashini_configured else "browser_fallback",
                "bhashini_configured": bhashini_configured,
                "supports_browser_fallback": True,
            },
            "demo_mode": Config.DEMO_MODE,
        }

    # ---------------------------------------------------------
    # Cache Helpers
    # ---------------------------------------------------------
    def _cache_get(self, store: OrderedDict, key: str) -> dict[str, Any] | None:
        item = store.get(key)
        if item is not None:
            store.move_to_end(key)
            return dict(item)
        return None

    def _cache_put(self, store: OrderedDict, key: str, value: dict[str, Any]) -> None:
        store[key] = dict(value)
        store.move_to_end(key)
        while len(store) > self._max_cache_entries:
            store.popitem(last=False)

    def _model_key(self, provider: str, model: str) -> str:
        return f"{provider}|{model}"

    def _is_model_cooled_down(self, provider: str, model: str) -> bool:
        key = self._model_key(provider, model)
        with self._cooldown_lock:
            until = self._model_cooldowns.get(key, 0)
            if until <= time.time():
                self._model_cooldowns.pop(key, None)
                return False
            return True

    def _mark_model_failure(self, provider: str, model: str, *, immediate: bool = False) -> None:
        key = self._model_key(provider, model)
        with self._cooldown_lock:
            failures = self._model_failures.get(key, 0) + 1
            self._model_failures[key] = failures
            if immediate or failures >= self._cooldown_failure_threshold:
                self._model_cooldowns[key] = time.time() + self._model_cooldown_seconds
                self._model_failures.pop(key, None)

    def _mark_model_success(self, provider: str, model: str) -> None:
        key = self._model_key(provider, model)
        with self._cooldown_lock:
            self._model_cooldowns.pop(key, None)
            self._model_failures.pop(key, None)

    @staticmethod
    def _compute_max_tokens(text_len: int, include_grammar: bool) -> int:
        if include_grammar or text_len > 220:
            return 900
        if text_len < 120:
            return 256
        return 512

    @staticmethod
    def _detect_script_language(text: str) -> str:
        """Simple heuristic fallback for language display when input contains Devanagari/Latin."""
        if not text:
            return "english"
        if re.search(r"[\u0900-\u097F]", text):
            sanskrit_hints = ("अस्ति", "भवतु", "नमः", "ॐ", "विजय", "ददाति", "पठामि", "सत्यमेव", "ः", "म्।", "म् ")
            if any(h in text for h in sanskrit_hints) or text.strip().endswith(("म्", "ः")):
                return "sanskrit"
            marathi_hints = ("आहे", "नाही", "तुझे", "माझे", "काय", "मी", "आम्ही", "ते", "शिकत", "कसे", "मराठी", "ळ")
            if any(h in text for h in marathi_hints):
                return "marathi"
            return "hindi"
        return "english"

    @staticmethod
    def _local_autocorrect(text: str, source_lang: str) -> tuple[str, str]:
        """Deterministic spelling/Sanskrit-diacritic cleanup for demo/offline mode."""
        cleaned = re.sub(r"\s+", " ", (text or "").strip())
        if not cleaned:
            return cleaned, ""

        notes = []
        updated = cleaned

        english_fixes = (
            (r"\bsankrit\b", "Sanskrit"),
            (r"\bsanscrit\b", "Sanskrit"),
            (r"\bhumilty\b", "humility"),
            (r"\bhumlity\b", "humility"),
            (r"\bknowlege\b", "knowledge"),
            (r"\bgrammer\b", "grammar"),
            (r"\bmornig\b", "morning"),
        )
        for pattern, replacement in english_fixes:
            if re.search(pattern, updated, flags=re.IGNORECASE):
                updated = re.sub(
                    pattern,
                    lambda m, rep=replacement: rep.capitalize() if m.group(0)[0].isupper() else rep,
                    updated,
                    flags=re.IGNORECASE,
                )
                notes.append("Fixed English spelling typos")

        sanskrit_fixes = (
            ("विनयम", "विनयम्"),
            ("सुप्रभातम", "सुप्रभातम्"),
            ("नमसते", "नमस्ते"),
            ("संकृत", "संस्कृत"),
            ("पठामि।", "पठामि।"),
        )
        for bad, good in sanskrit_fixes:
            if bad in updated and good not in updated:
                updated = updated.replace(bad, good)
                notes.append("Restored Devanagari halanta / conjunct spelling")

        if source_lang == "sanskrit" and updated.endswith(("म्", "ः")) and not updated.endswith(("।", ".", "?", "!")):
            updated = f"{updated}।"
            notes.append("Added Sanskrit sentence daṇḍa (।)")

        if updated == cleaned:
            return cleaned, ""
        unique_notes = "; ".join(dict.fromkeys(notes)) or "Corrected spelling and punctuation"
        return updated, unique_notes

    @staticmethod
    def _extract_json_block(raw_text: str) -> dict[str, Any]:
        """Extract JSON object from LLM response, stripping markdown code fences if present."""
        cleaned = (raw_text or "").strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
            cleaned = re.sub(r"\s*```$", "", cleaned)
        match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
        if match:
            cleaned = match.group(0)
        return json.loads(cleaned)

    def _build_translation_messages(
        self,
        source_text: str,
        source_lang: str,
        include_grammar: bool,
        target_lang: str = "sanskrit",
        auto_correct: bool = True,
    ) -> list[dict[str, str]]:
        norm_target = target_lang if target_lang in VALID_TARGET_LANGUAGES else "sanskrit"
        target_label = LANGUAGE_LABELS.get(norm_target, "Sanskrit")

        autocorrect_rule = (
            "If the input contains spelling typos, missing Devanagari mātrās/visarga (ः)/halanta (्)/anusvāra (ं), "
            "Sandhi errors, or misheard voice-to-text words, fix them cleanly in 'corrected_source' BEFORE translating, "
            "and briefly explain the fix in 'correction_note'. If the input is already correct, set 'corrected_source' "
            "to the exact input text and 'correction_note' to \"\"."
            if auto_correct
            else "Do NOT alter or correct the input text: set 'corrected_source' equal to the exact input and 'correction_note' to \"\"."
        )

        if norm_target == "sanskrit":
            lang_hint = (
                "auto-detect whether it is English, Hindi, or Marathi"
                if source_lang == "auto"
                else f"translate from {LANGUAGE_LABELS.get(source_lang, source_lang)}"
            )
            grammar_instruction = (
                '- "word_meanings": array of {"word": "<Sanskrit word in Devanagari>", "meaning": "<concise English meaning>", "role": "<case/tense/part of speech>"}\n'
                '- "grammar_note": "<1-2 sentence explanation of Vibhakti, Sandhi, or Lakāra used>"'
                if include_grammar
                else '- "word_meanings": []\n- "grammar_note": ""'
            )
            system_prompt = (
                "You are a classical Sanskrit scholar trained in Pāṇinīya vyākaraṇa. "
                f"Your task is to {lang_hint} into accurate, natural, grammatically sound Sanskrit in Devanagari script.\n"
                "Rules:\n"
                "1. Output ONLY valid JSON (no markdown fences, no extra prose).\n"
                "2. Use standard Devanagari with proper Halanta (्), Visarga (ः), and Anusvāra (ं) placements.\n"
                f"3. {autocorrect_rule}\n"
                "4. Match the JSON schema strictly:\n"
                "{\n"
                '  "detected_language": "english" | "hindi" | "marathi",\n'
                '  "corrected_source": "<cleaned input text>",\n'
                '  "correction_note": "<brief note if corrected, else empty string>",\n'
                '  "translated_text": "<Sanskrit translation in Devanagari>",\n'
                '  "transliteration": "<IAST transliteration>",\n'
                f"{grammar_instruction}\n"
                "}"
            )
            few_shot_user = "Input: Knowlege gives humilty." if auto_correct else "Input: Knowledge gives humility."
            few_shot_assistant = json.dumps(
                {
                    "detected_language": "english",
                    "corrected_source": "Knowledge gives humility.",
                    "correction_note": "Fixed spelling: 'Knowlege' -> 'Knowledge', 'humilty' -> 'humility'." if auto_correct else "",
                    "translated_text": "विद्या ददाति विनयम्।",
                    "transliteration": "Vidyā dadāti vinayam.",
                    "word_meanings": (
                        [
                            {"word": "विद्या", "meaning": "Knowledge", "role": "Fem. Nom. Sg."},
                            {"word": "ददाति", "meaning": "Gives", "role": "Verb Present 3rd Sg."},
                            {"word": "विनयम्", "meaning": "Humility", "role": "Masc. Acc. Sg."},
                        ]
                        if include_grammar
                        else []
                    ),
                    "grammar_note": (
                        "Subject 'विद्या' is nominative singular governing transitive verb 'ददाति' and accusative object 'विनयम्'."
                        if include_grammar
                        else ""
                    ),
                },
                ensure_ascii=False,
            )
        else:
            src_hint = (
                "Sanskrit (whether a single word, prose sentence, or classical shloka/verse)"
                if source_lang in ("auto", "sanskrit")
                else f"{LANGUAGE_LABELS.get(source_lang, source_lang)} or Sanskrit"
            )
            script_rule = (
                "Write translated_text in clear, natural English."
                if norm_target == "english"
                else f"Write translated_text in natural, idiomatic {target_label} using Devanagari script."
            )
            grammar_instruction = (
                f'- "word_meanings": array of padaccheda word meanings: {{"word": "<Sanskrit word in Devanagari>", "meaning": "<meaning in {target_label}>", "role": "<Vibhakti/Lakāra/Sandhi/PoS>"}}'
                f'\n- "grammar_note": "<1-2 sentence explanation in {target_label} (or clear English) covering Sandhi split, Vibhakti, or shloka context>"'
                if include_grammar
                else '- "word_meanings": []\n- "grammar_note": ""'
            )
            system_prompt = (
                "You are a classical Sanskrit scholar trained in Pāṇinīya vyākaraṇa and Indian literature. "
                f"Your task is to translate {src_hint} accurately into {target_label}.\n"
                "Rules:\n"
                "1. Output ONLY valid JSON (no markdown fences, no extra prose).\n"
                f"2. {script_rule}\n"
                f"3. {autocorrect_rule}\n"
                "4. Provide the IAST transliteration of the corrected Sanskrit input in 'transliteration'.\n"
                "5. Match the JSON schema strictly:\n"
                "{\n"
                '  "detected_language": "sanskrit",\n'
                '  "corrected_source": "<cleaned input text>",\n'
                '  "correction_note": "<brief note if corrected, else empty string>",\n'
                f'  "translated_text": "<accurate {target_label} translation>",\n'
                '  "transliteration": "<IAST transliteration of the Sanskrit input>",\n'
                f"{grammar_instruction}\n"
                "}"
            )
            few_shot_user = "Input: विद्या ददाति विनयम" if auto_correct else "Input: विद्या ददाति विनयम्।"
            sample_tr = {
                "english": "Knowledge gives humility.",
                "hindi": "विद्या विनम्रता देती है।",
                "marathi": "विद्या नम्रता देते.",
            }[norm_target]
            few_shot_assistant = json.dumps(
                {
                    "detected_language": "sanskrit",
                    "corrected_source": "विद्या ददाति विनयम्।",
                    "correction_note": "Restored final halanta 'म्' and daṇḍa (।)." if auto_correct else "",
                    "translated_text": sample_tr,
                    "transliteration": "Vidyā dadāti vinayam.",
                    "word_meanings": (
                        [
                            {"word": "विद्या", "meaning": "Knowledge" if norm_target == "english" else "ज्ञान", "role": "Fem. Nom. Sg."},
                            {"word": "ददाति", "meaning": "Gives" if norm_target == "english" else "देता/देते", "role": "Verb Present 3rd Sg."},
                            {"word": "विनयम्", "meaning": "Humility" if norm_target == "english" else "नम्रता", "role": "Masc. Acc. Sg."},
                        ]
                        if include_grammar
                        else []
                    ),
                    "grammar_note": (
                        "Subject 'विद्या' (Nominative) governs 'ददाति' and accusative object 'विनयम्'."
                        if include_grammar
                        else ""
                    ),
                },
                ensure_ascii=False,
            )

        return [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": few_shot_user},
            {"role": "assistant", "content": few_shot_assistant},
            {"role": "user", "content": f"Input: {source_text}"},
        ]

    # ---------------------------------------------------------
    # OpenAI-Compatible Provider Caller (OpenRouter / NVIDIA / Grok)
    # ---------------------------------------------------------
    def _call_openai_compatible(
        self,
        url: str,
        api_key: str,
        model: str,
        messages: list[dict[str, str]],
        extra_headers: dict[str, str] | None = None,
        max_tokens: int = 512,
        timeout: int = 30,
    ) -> dict[str, Any]:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        if extra_headers:
            headers.update(extra_headers)

        payload: dict[str, Any] = {
            "model": model,
            "messages": messages,
            "temperature": 0.2,
            "max_tokens": max_tokens,
            "response_format": {"type": "json_object"},
        }
        resp = self._http.post(url, headers=headers, json=payload, timeout=timeout)
        # Some OpenAI-compatible free models reject response_format; retry once without it.
        if resp.status_code in (400, 422) and "response_format" in (resp.text or "").lower():
            payload.pop("response_format", None)
            resp = self._http.post(url, headers=headers, json=payload, timeout=timeout)
        if resp.status_code == 429:
            raise TranslatorError(
                "Translation provider is currently rate-limited. Please wait a moment and try again.",
                status_code=429,
                code="TRANSLATOR_RATE_LIMITED",
            )
        if resp.status_code >= 400:
            raise TranslatorError(
                f"Translation provider returned an error (HTTP {resp.status_code}).",
                status_code=404 if resp.status_code == 404 else 502,
                code="PROVIDER_NOT_FOUND" if resp.status_code == 404 else "PROVIDER_HTTP_ERROR",
            )

        data = resp.json()
        choices = data.get("choices") or []
        if not choices:
            raise TranslatorError("Translation provider returned an empty response.", status_code=502)
        content = (choices[0].get("message") or {}).get("content") or ""
        parsed = self._extract_json_block(content)
        translated_text = str(parsed.get("translated_text") or parsed.get("sanskrit_text") or "").strip()
        if not translated_text:
            raise TranslatorError("Translation model did not return translated output.", status_code=502)

        raw_meanings = parsed.get("word_meanings") if isinstance(parsed.get("word_meanings"), list) else []
        norm_meanings = []
        for item in raw_meanings:
            if not isinstance(item, dict):
                continue
            word_val = str(item.get("word") or item.get("sanskrit") or "").strip()
            meaning_val = str(item.get("meaning") or item.get("english") or "").strip()
            role_val = str(item.get("role") or item.get("grammar") or "").strip()
            if word_val or meaning_val:
                norm_meanings.append({"word": word_val, "meaning": meaning_val, "role": role_val})

        return {
            "detected_language": str(parsed.get("detected_language") or "").lower(),
            "corrected_source": str(parsed.get("corrected_source") or "").strip(),
            "correction_note": str(parsed.get("correction_note") or "").strip(),
            "translated_text": translated_text,
            "transliteration": str(parsed.get("transliteration") or "").strip(),
            "word_meanings": norm_meanings,
            "grammar_note": str(parsed.get("grammar_note") or "").strip(),
        }

    def _assemble_translation_result(
        self,
        *,
        clean_text: str,
        norm_lang: str,
        norm_target: str,
        include_grammar: bool,
        auto_correct: bool,
        provider: str,
        model: str,
        out: dict[str, Any],
        demo_mode: bool = False,
    ) -> dict[str, Any]:
        corrected_src = (out.get("corrected_source") or "").strip() if auto_correct else ""
        if not corrected_src:
            corrected_src = clean_text
        was_corrected = bool(auto_correct and corrected_src != clean_text)
        correction_note = (out.get("correction_note") or "").strip() if was_corrected else ""
        if was_corrected and not correction_note:
            correction_note = "Smart auto-correction refined spelling or Sanskrit diacritics."

        translated_text = out["translated_text"]
        return {
            "source_text": clean_text,
            "corrected_source": corrected_src,
            "was_corrected": was_corrected,
            "correction_note": correction_note,
            "source_language": norm_lang,
            "target_language": norm_target,
            "detected_language": (
                "sanskrit"
                if norm_lang == "sanskrit"
                else (out.get("detected_language") or self._detect_script_language(corrected_src))
            ),
            "translated_text": translated_text,
            "sanskrit_text": translated_text if norm_target == "sanskrit" else "",
            "transliteration": out.get("transliteration", ""),
            "word_meanings": out.get("word_meanings", []) if include_grammar else [],
            "grammar_note": out.get("grammar_note", "") if include_grammar else "",
            "provider": provider,
            "model": model,
            "cached": False,
            "demo_mode": demo_mode,
        }

    def _build_demo_translation(
        self,
        source_text: str,
        source_lang: str,
        target_lang: str,
        include_grammar: bool,
        auto_correct: bool,
        provider: str,
        model: str,
    ) -> dict[str, Any]:
        corrected_src, local_note = (
            self._local_autocorrect(source_text, source_lang) if auto_correct else (source_text, "")
        )
        lowered = corrected_src.strip().lower().rstrip(".!?।")
        if target_lang != "sanskrit":
            detected = "sanskrit" if source_lang in ("auto", "sanskrit") else source_lang
            for sample in DEMO_FROM_SANSKRIT:
                if any(m in lowered for m in sample["matches"]):
                    out_text = sample["translations"].get(target_lang, sample["translations"]["english"])
                    return self._assemble_translation_result(
                        clean_text=source_text,
                        norm_lang=source_lang,
                        norm_target=target_lang,
                        include_grammar=include_grammar,
                        auto_correct=auto_correct,
                        provider=provider,
                        model=model or "demo-fallback",
                        out={
                            "detected_language": detected,
                            "corrected_source": corrected_src,
                            "correction_note": local_note,
                            "translated_text": out_text,
                            "transliteration": sample["transliteration"],
                            "word_meanings": sample["word_meanings"].get(target_lang, []),
                            "grammar_note": sample["grammar_note"],
                        },
                        demo_mode=True,
                    )

            generic_out = {
                "english": "Knowledge gives humility (sample Sanskrit meaning).",
                "hindi": "विद्या विनम्रता देती है (नमूना अनुवाद)।",
                "marathi": "विद्या नम्रता देते (नमुना भाषांतर).",
            }.get(target_lang, "Knowledge gives humility.")
            return self._assemble_translation_result(
                clean_text=source_text,
                norm_lang=source_lang,
                norm_target=target_lang,
                include_grammar=include_grammar,
                auto_correct=auto_correct,
                provider=provider,
                model=model or "demo-fallback",
                out={
                    "detected_language": detected,
                    "corrected_source": corrected_src,
                    "correction_note": local_note,
                    "translated_text": generic_out,
                    "transliteration": "Vidyā dadāti vinayam.",
                    "word_meanings": [{"word": "संस्कृतम्", "meaning": "Sanskrit", "role": "Noun (Neuter)"}],
                    "grammar_note": "Sample output shown because Demo Mode is active.",
                },
                demo_mode=True,
            )

        detected = (
            self._detect_script_language(corrected_src)
            if source_lang == "auto"
            else LANGUAGE_NORMALIZE_MAP.get(source_lang, "english")
        )
        for sample in DEMO_TRANSLATIONS:
            if any(m in lowered for m in sample["matches"]):
                return self._assemble_translation_result(
                    clean_text=source_text,
                    norm_lang=source_lang,
                    norm_target="sanskrit",
                    include_grammar=include_grammar,
                    auto_correct=auto_correct,
                    provider=provider,
                    model=model or "demo-fallback",
                    out={
                        "detected_language": sample["detected_language"] if source_lang == "auto" else detected,
                        "corrected_source": corrected_src,
                        "correction_note": local_note,
                        "translated_text": sample["sanskrit_text"],
                        "transliteration": sample["transliteration"],
                        "word_meanings": sample["word_meanings"],
                        "grammar_note": sample["grammar_note"],
                    },
                    demo_mode=True,
                )

        return self._assemble_translation_result(
            clean_text=source_text,
            norm_lang=source_lang,
            norm_target="sanskrit",
            include_grammar=include_grammar,
            auto_correct=auto_correct,
            provider=provider,
            model=model or "demo-fallback",
            out={
                "detected_language": detected,
                "corrected_source": corrected_src,
                "correction_note": local_note,
                "translated_text": "अहं संस्कृतं पठामि। सत्यमेव जयते।",
                "transliteration": "Ahaṃ saṃskṛtaṃ paṭhāmi. Satyameva jayate.",
                "word_meanings": [
                    {"word": "अहम्", "meaning": "I", "role": "Pronoun (Nom. Sg.)"},
                    {"word": "संस्कृतम्", "meaning": "Sanskrit", "role": "Noun (Acc. Sg.)"},
                    {"word": "पठामि", "meaning": "Study / Learn", "role": "Verb (1st Sg.)"},
                ],
                "grammar_note": "Sample translation shown because OpenRouter/translator API key is not configured or Demo Mode is active.",
            },
            demo_mode=True,
        )

    # ---------------------------------------------------------
    # Public API: Translate Text
    # ---------------------------------------------------------
    def translate_text(
        self,
        source_text: str,
        source_lang: str = "auto",
        target_lang: str = "sanskrit",
        provider: str = "groq",
        model: str | None = None,
        include_grammar: bool = False,
        auto_correct: bool = True,
        force_demo: bool = False,
        db_service: Any = None,
    ) -> dict[str, Any]:
        clean_text = (source_text or "").strip()
        if not clean_text:
            raise TranslatorError("Please enter text to translate.", status_code=400, code="EMPTY_INPUT")
        if len(clean_text) > 1500:
            raise TranslatorError("Input text exceeds the 1,500 character limit.", status_code=400, code="INPUT_TOO_LONG")

        norm_lang = LANGUAGE_NORMALIZE_MAP.get((source_lang or "auto").strip().lower(), "auto")
        norm_target = LANGUAGE_NORMALIZE_MAP.get((target_lang or "sanskrit").strip().lower(), "sanskrit")
        if norm_target not in VALID_TARGET_LANGUAGES:
            norm_target = "sanskrit"

        if norm_lang != "auto" and norm_lang == norm_target:
            raise TranslatorError(
                "Source and target languages must be different.",
                status_code=400,
                code="SAME_LANGUAGE",
            )

        norm_provider = (provider or "groq").strip().lower()
        if norm_provider not in ("groq", "openrouter", "nvidia", "xai"):
            norm_provider = "groq"

        default_model = {
            "groq": Config.GROQ_TRANSLATE_MODEL,
            "openrouter": Config.OPENROUTER_MODEL,
            "nvidia": Config.NVIDIA_MODEL,
            "xai": Config.XAI_MODEL,
        }[norm_provider]
        chosen_model = (model or default_model).strip()

        cache_raw = f"{norm_provider}|{chosen_model}|{norm_lang}|{norm_target}|{int(include_grammar)}|{int(auto_correct)}|{clean_text}"
        cache_key = hashlib.sha256(cache_raw.encode("utf-8")).hexdigest()

        if not force_demo:
            cached = self._cache_get(self._translation_cache, cache_key)
            if cached:
                cached["cached"] = True
                return cached
            if db_service is not None:
                db_cached = db_service.get_cached_translation(cache_key)
                if db_cached:
                    db_cached["cached"] = True
                    self._cache_put(self._translation_cache, cache_key, db_cached)
                    return db_cached

        provider_key_map = {
            "groq": Config.GROQ_API_KEY,
            "openrouter": Config.OPENROUTER_API_KEY,
            "nvidia": Config.NVIDIA_API_KEY,
            "xai": Config.XAI_API_KEY,
        }
        api_key = provider_key_map.get(norm_provider, "")

        # If Groq is requested but not configured, fall back to OpenRouter automatically.
        if not force_demo and norm_provider == "groq" and not api_key and Config.OPENROUTER_API_KEY:
            norm_provider = "openrouter"
            api_key = Config.OPENROUTER_API_KEY
            # Don't carry a Groq model ID over to OpenRouter.
            chosen_model = Config.OPENROUTER_MODEL.strip()
            default_model = Config.OPENROUTER_MODEL

        if force_demo or (not api_key and Config.DEMO_MODE):
            return self._build_demo_translation(
                clean_text, norm_lang, norm_target, include_grammar, auto_correct, norm_provider, chosen_model
            )

        if not api_key:
            provider_env_names = {
                "groq": "GROQ_API_KEY",
                "openrouter": "OPENROUTER_API_KEY",
                "nvidia": "NVIDIA_API_KEY",
                "xai": "XAI_API_KEY",
            }
            raise TranslatorError(
                f"{norm_provider.upper()} is not configured on the server yet ({provider_env_names[norm_provider]} missing).",
                status_code=503,
                code="PROVIDER_NOT_CONFIGURED",
            )

        messages = self._build_translation_messages(
            clean_text,
            norm_lang,
            include_grammar,
            target_lang=norm_target,
            auto_correct=auto_correct,
        )

        def _try_models(provider_name: str, url: str, key: str, candidates: list[str], extra_headers: dict[str, str] | None = None, timeout_s: int = 8) -> dict[str, Any] | None:
            last_err: TranslatorError | None = None
            max_tokens = self._compute_max_tokens(len(clean_text), include_grammar)
            for candidate in candidates:
                if not candidate or self._is_model_cooled_down(provider_name, candidate):
                    continue
                try:
                    out = self._call_openai_compatible(
                        url=url,
                        api_key=key,
                        model=candidate,
                        messages=messages,
                        extra_headers=extra_headers,
                        max_tokens=max_tokens,
                        timeout=timeout_s,
                    )
                    self._mark_model_success(provider_name, candidate)
                    result = self._assemble_translation_result(
                        clean_text=clean_text,
                        norm_lang=norm_lang,
                        norm_target=norm_target,
                        include_grammar=include_grammar,
                        auto_correct=auto_correct,
                        provider=provider_name,
                        model=candidate,
                        out=out,
                        demo_mode=False,
                    )
                    self._cache_put(self._translation_cache, cache_key, result)
                    if db_service is not None:
                        db_service.set_cached_translation(cache_key, result)
                    return result
                except TranslatorError as te:
                    # Immediate cooldown only on rate-limit / missing model; 2-strike on transient failures.
                    immediate = te.status_code in (404, 429) or te.code in ("TRANSLATOR_RATE_LIMITED", "PROVIDER_NOT_FOUND")
                    self._mark_model_failure(provider_name, candidate, immediate=immediate)
                    last_err = te
                    logger.warning(f"{provider_name} model '{candidate}' failed: {te}")
                except Exception as exc:
                    self._mark_model_failure(provider_name, candidate, immediate=False)
                    last_err = TranslatorError(f"{provider_name} request failed. Please try again.", status_code=502)
                    logger.warning(f"{provider_name} model '{candidate}' exception: {exc}")
            if last_err:
                raise last_err
            return None

        if norm_provider == "groq":
            candidates = [chosen_model] + [m for m in Config.GROQ_TRANSLATE_FALLBACK_MODELS if m and m != chosen_model]
            # Auto-route complex Sanskrit shlokas / grammar breakdowns to strongest Groq model first
            # unless the caller explicitly picked a non-default model.
            if (include_grammar or norm_lang == "sanskrit") and chosen_model == Config.GROQ_TRANSLATE_MODEL:
                strong_candidates = [m for m in candidates if "120b" in m or "70b" in m]
                if strong_candidates:
                    lead = strong_candidates[0]
                    candidates = [lead] + [m for m in candidates if m != lead]
            groq_err: TranslatorError | None = None
            try:
                res = _try_models("groq", "https://api.groq.com/openai/v1/chat/completions", api_key, candidates, timeout_s=6)
                if res:
                    return res
                # None means all candidates were skipped (cooldown) or list was empty.
                groq_err = TranslatorError("All Groq models are temporarily cooling down. Please try again.", status_code=503, code="GROQ_COOLDOWN")
            except TranslatorError as e:
                groq_err = e

            # Automatic fallback to OpenRouter when Groq is rate-limited/unavailable/cooling down.
            if Config.OPENROUTER_API_KEY:
                logger.warning(f"Groq unavailable, falling back to OpenRouter: {groq_err}")
                or_candidates = [Config.OPENROUTER_MODEL] + [m for m in Config.OPENROUTER_FALLBACK_MODELS if m != Config.OPENROUTER_MODEL]
                try:
                    res = _try_models(
                        "openrouter",
                        "https://openrouter.ai/api/v1/chat/completions",
                        Config.OPENROUTER_API_KEY,
                        or_candidates,
                        extra_headers={"HTTP-Referer": Config.OPENROUTER_SITE_URL, "X-Title": "VaaniAI Sanskrit Translator"},
                        timeout_s=8,
                    )
                    if res:
                        return res
                except TranslatorError as or_err:
                    groq_err = or_err
            if Config.DEMO_MODE:
                return self._build_demo_translation(clean_text, norm_lang, norm_target, include_grammar, auto_correct, "groq", chosen_model)
            raise groq_err or TranslatorError("All Groq models are currently busy. Please try again.", status_code=503)

        if norm_provider == "openrouter":
            candidate_models = [chosen_model] + [m for m in Config.OPENROUTER_FALLBACK_MODELS if m and m != chosen_model]
            try:
                res = _try_models(
                    "openrouter",
                    "https://openrouter.ai/api/v1/chat/completions",
                    api_key,
                    candidate_models,
                    extra_headers={"HTTP-Referer": Config.OPENROUTER_SITE_URL, "X-Title": "VaaniAI Sanskrit Translator"},
                    timeout_s=8,
                )
                if res:
                    return res
            except TranslatorError:
                if Config.DEMO_MODE:
                    return self._build_demo_translation(clean_text, norm_lang, norm_target, include_grammar, auto_correct, "openrouter", chosen_model)
                raise
            if Config.DEMO_MODE:
                return self._build_demo_translation(clean_text, norm_lang, norm_target, include_grammar, auto_correct, "openrouter", chosen_model)
            raise TranslatorError("All OpenRouter models are currently busy. Please try again.", status_code=503)

        endpoint_url = (
            "https://integrate.api.nvidia.com/v1/chat/completions"
            if norm_provider == "nvidia"
            else "https://api.x.ai/v1/chat/completions"
        )
        try:
            out = self._call_openai_compatible(
                url=endpoint_url,
                api_key=api_key,
                model=chosen_model,
                messages=messages,
                max_tokens=self._compute_max_tokens(len(clean_text), include_grammar),
                timeout=10,
            )
        except TranslatorError:
            raise
        except Exception as exc:
            logger.error(f"Provider '{norm_provider}' failed: {exc}")
            raise TranslatorError("Translation service is temporarily unavailable.", status_code=502)

        result = self._assemble_translation_result(
            clean_text=clean_text,
            norm_lang=norm_lang,
            norm_target=norm_target,
            include_grammar=include_grammar,
            auto_correct=auto_correct,
            provider=norm_provider,
            model=chosen_model,
            out=out,
            demo_mode=False,
        )
        self._cache_put(self._translation_cache, cache_key, result)
        if db_service is not None:
            db_service.set_cached_translation(cache_key, result)
        return result

    # ---------------------------------------------------------
    # Public API: Speech-to-Text (Groq Whisper - No Gemini)
    # ---------------------------------------------------------
    def transcribe_speech(
        self,
        audio_path: Path | None,
        source_lang: str = "auto",
        force_demo: bool = False,
        sample_index: int = 0,
    ) -> dict[str, Any]:
        norm_lang = LANGUAGE_NORMALIZE_MAP.get((source_lang or "auto").strip().lower(), "auto")

        if force_demo or (not Config.GROQ_API_KEY and Config.DEMO_MODE):
            sample = DEMO_STT_SAMPLES[sample_index % len(DEMO_STT_SAMPLES)]
            return {
                "text": sample["text"],
                "detected_language": sample["language"],
                "provider": "groq-whisper-demo",
                "demo_mode": True,
            }

        if not Config.GROQ_API_KEY:
            raise TranslatorError(
                "Speech-to-text requires GROQ_API_KEY in backend configuration.",
                status_code=503,
                code="STT_NOT_CONFIGURED",
            )

        if not audio_path or not audio_path.exists():
            raise TranslatorError("No audio recording was received.", status_code=400, code="AUDIO_REQUIRED")

        form_data: dict[str, str] = {
            "model": Config.GROQ_STT_MODEL,
            "response_format": "verbose_json",
        }
        if norm_lang != "auto" and norm_lang in LANGUAGE_ISO_MAP:
            form_data["language"] = LANGUAGE_ISO_MAP[norm_lang]
        if norm_lang == "sanskrit":
            form_data["prompt"] = "संस्कृतम् श्लोकः वाक्यम् पदानि देवनागरी"

        try:
            with open(audio_path, "rb") as audio_file:
                files = {"file": (audio_path.name, audio_file, "application/octet-stream")}
                resp = self._http.post(
                    "https://api.groq.com/openai/v1/audio/transcriptions",
                    headers={"Authorization": f"Bearer {Config.GROQ_API_KEY}"},
                    data=form_data,
                    files=files,
                    timeout=30,
                )
        except Exception as exc:
            logger.error(f"Groq Whisper request error: {exc}")
            raise TranslatorError("Speech recognition service could not be reached.", status_code=502)

        if resp.status_code == 429:
            raise TranslatorError(
                "Speech recognition rate limit reached. Please try again in a few seconds.",
                status_code=429,
                code="STT_RATE_LIMITED",
            )
        if resp.status_code >= 400:
            raise TranslatorError(
                f"Speech recognition failed (HTTP {resp.status_code}).",
                status_code=502,
                code="STT_FAILED",
            )

        data = resp.json()
        transcript = str(data.get("text") or "").strip()
        raw_lang = str(data.get("language") or "").strip().lower()
        detected = LANGUAGE_NORMALIZE_MAP.get(raw_lang, self._detect_script_language(transcript))

        if not transcript:
            raise TranslatorError("No clear speech detected in the recording.", status_code=422, code="EMPTY_TRANSCRIPT")

        return {
            "text": transcript,
            "detected_language": detected,
            "provider": "groq-whisper",
            "demo_mode": False,
        }

    # ---------------------------------------------------------
    # Public API: Text-to-Speech (Option A: Bhashini + Browser Fallback)
    # ---------------------------------------------------------
    def synthesize_sanskrit_speech(self, text: str, language: str = "sanskrit") -> dict[str, Any]:
        clean_text = (text or "").strip()
        if not clean_text:
            raise TranslatorError("No text provided for speech synthesis.", status_code=400, code="EMPTY_TEXT")
        if len(clean_text) > 1000:
            raise TranslatorError("TTS text exceeds 1,000 character limit.", status_code=400, code="TEXT_TOO_LONG")

        norm_lang = LANGUAGE_NORMALIZE_MAP.get((language or "sanskrit").strip().lower(), "sanskrit")
        if norm_lang not in VALID_TARGET_LANGUAGES:
            norm_lang = "sanskrit"

        tts_key = hashlib.sha256(f"{norm_lang}|{clean_text}".encode("utf-8")).hexdigest()
        cached = self._cache_get(self._tts_cache, tts_key)
        if cached:
            cached["cached"] = True
            return cached

        inference_key = Config.BHASHINI_INFERENCE_KEY or Config.BHASHINI_API_KEY
        if not inference_key or not Config.BHASHINI_TTS_SERVICE_ID:
            return {
                "provider": "browser_fallback",
                "language": norm_lang,
                "audio_base64": None,
                "mime_type": None,
                "text": clean_text,
                "cached": False,
                "message": "Using browser voice synthesis. Add Bhashini credentials in backend/.env for neural TTS.",
            }

        try:
            headers = {
                "Content-Type": "application/json",
                "Authorization": inference_key,
            }
            if Config.BHASHINI_USER_ID:
                headers["userID"] = Config.BHASHINI_USER_ID

            bhashini_lang = LANGUAGE_ISO_MAP.get(norm_lang, "sa")
            payload = {
                "pipelineTasks": [
                    {
                        "taskType": "tts",
                        "config": {
                            "language": {"sourceLanguage": bhashini_lang},
                            "serviceId": Config.BHASHINI_TTS_SERVICE_ID,
                            "gender": "female",
                            "samplingRate": 22050,
                        },
                    }
                ],
                "inputData": {
                    "input": [{"source": clean_text}],
                },
            }
            resp = self._http.post(
                "https://dhruva-api.bhashini.gov.in/services/inference/pipeline",
                headers=headers,
                json=payload,
                timeout=20,
            )
            if resp.status_code < 400:
                body = resp.json()
                pipeline_resp = body.get("pipelineResponse") or []
                audio_list = (pipeline_resp[0].get("audio") or []) if pipeline_resp else []
                audio_b64 = audio_list[0].get("audioContent") if audio_list else None
                if audio_b64:
                    # Validate base64 cleanly before caching
                    base64.b64decode(audio_b64, validate=True)
                    result = {
                        "provider": "bhashini",
                        "language": norm_lang,
                        "audio_base64": audio_b64,
                        "mime_type": "audio/wav",
                        "text": clean_text,
                        "cached": False,
                        "message": "Generated via Bhashini TTS.",
                    }
                    self._cache_put(self._tts_cache, tts_key, result)
                    return result
        except Exception as exc:
            logger.warning(f"Bhashini TTS failed, falling back cleanly to browser TTS: {exc}")

        return {
            "provider": "browser_fallback",
            "language": norm_lang,
            "audio_base64": None,
            "mime_type": None,
            "text": clean_text,
            "cached": False,
            "message": "Bhashini TTS unavailable right now; using browser voice synthesis.",
        }


translator_service = TranslatorService()
