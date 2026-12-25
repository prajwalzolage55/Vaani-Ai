export interface AdminHealth {
  supabase_connected: boolean;
  gemini_configured: boolean;
  groq_configured: boolean;
  openrouter_configured: boolean;
  firebase_admin_configured: boolean;
}

export interface AdminOverviewStats {
  total_users: number;
  active_users_7d: number;
  active_users_30d: number;
  admin_count: number;
  suspended_count: number;
  total_attempts: number;
  total_translations: number;
  attempts_today: number;
  translations_today: number;
  average_score: number;
  translation_cache_size: number;
}

export interface AdminOverviewResponse {
  success: boolean;
  stats: AdminOverviewStats;
  health: AdminHealth;
}

export interface AdminUserRow {
  _id: string;
  uid: string;
  email: string;
  display_name?: string;
  photo_url?: string;
  auth_provider?: string;
  preferred_language?: string;
  level?: string;
  daily_goal?: number;
  bio?: string;
  role: "user" | "admin";
  is_suspended: boolean;
  created_at?: string;
  last_login_at?: string;
  updated_at?: string;
}

export interface AdminUserDetail {
  profile: AdminUserRow;
  growth: Record<string, number | string> | null;
  attempts: Record<string, unknown>[];
  translations: Record<string, unknown>[];
}

export interface AdminPracticeItem {
  _id: string;
  text: string;
  transliteration?: string;
  meaning?: string;
  title?: string;
  type?: string;
  language: "sanskrit" | "hindi";
  level: "beginner" | "intermediate";
  focus_sounds?: string[];
  sthana_primary?: string;
  audio_url?: string;
}

export interface AdminSound {
  symbol: string;
  roman: string;
  type: string;
  varga: string;
  sthana: string;
  sthana_name: string;
  sthana_desc: string;
  sutra: string;
  ghosha: boolean;
  mahaprana: boolean;
  anatomical_tip: string;
}

export interface AdminAuditLog {
  id: string;
  actor_uid: string;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminPageResponse<T> {
  success: boolean;
  total: number;
  limit: number;
  offset: number;
  users?: T[];
  items?: T[];
  attempts?: T[];
  translations?: T[];
  logs?: T[];
}
