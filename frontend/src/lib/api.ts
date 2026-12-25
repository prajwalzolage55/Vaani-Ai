export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parseJsonSafe(res: Response) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
  token?: string | null
) {
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "VaaniAI server is waking up or unreachable right now. Please try again in a few seconds.",
      503,
      "BACKEND_WAKING"
    );
  }

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new ApiError(
      data?.error || `Request failed (${res.status})`,
      res.status,
      data?.code
    );
  }
  return data;
}

export const VaaniApi = {
  getHealth: () => apiFetch("/api/health"),
  getItems: (level = "", language = "") => {
    const params = new URLSearchParams();
    if (level) params.set("level", level);
    if (language) params.set("language", language);
    const qs = params.toString();
    return apiFetch(`/api/items${qs ? `?${qs}` : ""}`);
  },
  getAllSounds: () => apiFetch("/api/sounds"),
  getSound: (symbol: string) => apiFetch(`/api/sounds/${encodeURIComponent(symbol)}`),

  getProfile: (token: string) => apiFetch("/api/profile", { method: "GET" }, token),
  updateProfile: (token: string, payload: Record<string, unknown>) =>
    apiFetch(
      "/api/profile",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      token
    ),

  analyze: (token: string, formData: FormData) =>
    apiFetch("/api/analyze", { method: "POST", body: formData }, token),

  getProgress: (token: string) => apiFetch("/api/progress", { method: "GET" }, token),
  clearProgress: (token: string) => apiFetch("/api/progress", { method: "DELETE" }, token),
  getAttempt: (token: string, attemptId: string) =>
    apiFetch(`/api/attempts/${encodeURIComponent(attemptId)}`, { method: "GET" }, token),
  deleteAttempt: (token: string, attemptId: string) =>
    apiFetch(`/api/attempts/${encodeURIComponent(attemptId)}`, { method: "DELETE" }, token),

  freeTranscribe: (token: string, formData: FormData) =>
    apiFetch("/api/free/transcribe", { method: "POST", body: formData }, token),
  freeIdentify: (token: string, payload: { heard_text: string; audio_token?: string; force_demo?: boolean }) =>
    apiFetch(
      "/api/free/identify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      token
    ),
  freeAnalyze: (token: string, payload: { heard_text: string; intended_text: string; audio_token?: string }) =>
    apiFetch(
      "/api/free/analyze",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      token
    ),

  getTranslateOptions: (token: string) =>
    apiFetch("/api/translate/options", { method: "GET" }, token),
  translateText: (
    token: string,
    payload: {
      text: string;
      source_language?: string;
      target_language?: string;
      provider?: string;
      model?: string;
      include_grammar?: boolean;
      auto_correct?: boolean;
      save_history?: boolean;
      force_demo?: boolean;
    }
  ) =>
    apiFetch(
      "/api/translate",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      token
    ),
  translateStt: (token: string, formData: FormData) =>
    apiFetch("/api/translate/stt", { method: "POST", body: formData }, token),
  translateTts: (token: string, text: string, language = "sanskrit") =>
    apiFetch(
      "/api/translate/tts",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language }),
      },
      token
    ),
  getTranslationHistory: (token: string) =>
    apiFetch("/api/translate/history", { method: "GET" }, token),
  deleteTranslationItem: (token: string, translationId: string) =>
    apiFetch(`/api/translate/history/${encodeURIComponent(translationId)}`, { method: "DELETE" }, token),
  clearTranslationHistory: (token: string) =>
    apiFetch("/api/translate/history", { method: "DELETE" }, token),

  // Admin Control Panel (always enforced server-side against Firebase tokens + Supabase role)
  adminGet: (token: string, path: string, params?: Record<string, string | number>) => {
    const qs = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([, value]) => value !== "" && value !== undefined && value !== null)
            .map(([key, value]) => [key, String(value)])
        ).toString()
      : "";
    return apiFetch(
      `/api/admin${path}${qs ? `?${qs}` : ""}`,
      { method: "GET", cache: "no-store" },
      token
    );
  },
  adminMutate: (
    token: string,
    method: "POST" | "PUT" | "PATCH" | "DELETE",
    path: string,
    body?: unknown
  ) =>
    apiFetch(
      `/api/admin${path}`,
      {
        method,
        cache: "no-store",
        ...(body !== undefined
          ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
          : {}),
      },
      token
    ),
};
