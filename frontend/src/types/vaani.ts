export interface PhoneticDetail {
  symbol: string;
  sthana?: string;
  sthana_name?: string;
}

export interface PracticeItem {
  _id: string;
  text: string;
  transliteration: string;
  meaning?: string;
  type: "letter" | "word" | "shloka" | string;
  level?: string;
  language?: string;
  sthana_primary?: string;
  audio_url?: string;
  phonetic_details?: PhoneticDetail[];
}

export interface CharResult {
  char: string;
  heard?: string;
  status: "correct" | "error" | string;
  feedback?: {
    expected_sthana?: string;
    expected_sthana_name?: string;
    expected_meta?: {
      sthana?: string;
      sthana_name?: string;
    };
  };
}

export interface PhoneticError {
  expected_char?: string;
  heard_char?: string;
  difference_summary?: string;
  corrective_tip?: string;
  expected_sutra?: string;
  expected_sthana?: string;
  expected_sthana_name?: string;
  heard_sthana?: string;
  heard_sthana_name?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  attempt_id?: string;
  target_item?: PracticeItem;
  score: number;
  overall_clarity?: number;
  recognized_text?: string;
  recognized_transliteration?: string;
  tip?: string;
  errors: PhoneticError[];
  char_results: CharResult[];
  demo_mode?: boolean;
}

export interface AttemptRecord {
  _id: string;
  user_id?: string;
  item_id: string;
  target_title?: string;
  target_text?: string;
  target_transliteration?: string;
  recognized_text?: string;
  score: number;
  errors: PhoneticError[];
  char_results?: CharResult[];
  tip?: string;
  created_at?: string;
}

export interface WeakSoundEntry {
  roman?: string;
  count: number;
  tip?: string;
}

export interface WeakVargaInfo {
  error_count: number;
  sounds: Record<string, WeakSoundEntry>;
}

export interface ProgressData {
  attempts: AttemptRecord[];
  weak_sounds: Record<string, WeakVargaInfo>;
  total_attempts?: number;
}

export interface ProgressResponse extends Partial<ProgressData> {
  success?: boolean;
  progress?: ProgressData;
  growth?: GrowthSummary;
}

export interface GrowthSummary {
  total_attempts: number;
  average_score: number;
  best_score: number;
  latest_score: number;
  improvement_delta: number;
  perfect_count: number;
  streak_days: number;
  today_attempts: number;
  weakest_varga: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  display_name: string;
  photo_url?: string;
  auth_provider?: string;
  preferred_language?: string;
  level?: string;
  daily_goal?: number;
  bio?: string;
  timezone?: string;
  created_at?: string;
  role?: "user" | "admin";
  is_suspended?: boolean;
}

export interface FreeTranscribeResponse {
  success: boolean;
  heard_text: string;
  heard_transliteration?: string;
  clarity?: number;
  audio_token?: string;
  demo_mode?: boolean;
}

export interface FreeIdentifyResponse {
  success: boolean;
  source?: string;
  standard_text: string;
  standard_transliteration?: string;
  meaning?: string;
  iks_analysis?: {
    vedanga_context?: string;
    chandas?: string;
    key_phonetic_features?: string;
    spiritual_significance?: string;
  };
}

export interface FreeAnalyzeResponse {
  success: boolean;
  score: number;
  raw_accuracy?: number;
  total_phonemes?: number;
  matched_phonemes?: number;
  error_count?: number;
  char_results: CharResult[];
  errors: PhoneticError[];
  tip?: string;
  heard_text?: string;
  intended_text?: string;
  attempt_id?: string;
}

export interface TranslatorWordMeaning {
  word: string;
  meaning: string;
  role?: string;
}

export interface TranslatorModelOption {
  id: string;
  label: string;
}

export interface TranslatorProviderOption {
  id: "openrouter" | "nvidia" | "xai" | string;
  name: string;
  configured: boolean;
  default_model: string;
  models: TranslatorModelOption[];
  optional: boolean;
}

export interface TranslatorOptionsResponse {
  success: boolean;
  providers: TranslatorProviderOption[];
  stt: {
    provider: string;
    model: string;
    configured: boolean;
  };
  tts: {
    provider: string;
    bhashini_configured: boolean;
    supports_browser_fallback: boolean;
  };
  demo_mode: boolean;
}

export interface TranslateResponse {
  success: boolean;
  translation_id?: string | null;
  source_text: string;
  corrected_source?: string;
  was_corrected?: boolean;
  correction_note?: string;
  source_language: string;
  target_language?: string;
  detected_language: string;
  translated_text?: string;
  sanskrit_text: string;
  transliteration?: string;
  word_meanings?: TranslatorWordMeaning[];
  grammar_note?: string;
  provider: string;
  model: string;
  cached?: boolean;
  demo_mode?: boolean;
}

export interface TranslateSttResponse {
  success: boolean;
  text: string;
  detected_language: string;
  provider: string;
  demo_mode?: boolean;
}

export interface TranslateTtsResponse {
  success: boolean;
  provider: "bhashini" | "browser_fallback" | string;
  language?: string;
  audio_base64: string | null;
  mime_type: string | null;
  text: string;
  cached?: boolean;
  message?: string;
}

export interface TranslationHistoryItem {
  _id: string;
  source_text: string;
  source_language: string;
  target_language?: string;
  detected_language: string;
  translated_text?: string;
  sanskrit_text: string;
  transliteration?: string;
  word_meanings?: TranslatorWordMeaning[];
  grammar_note?: string;
  provider?: string;
  model?: string;
  demo_mode?: boolean;
  created_at?: string;
}
