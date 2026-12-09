/**
 * Escape untrusted strings before inserting into HTML templates.
 */
function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
window.escapeHtml = escapeHtml;

/**
 * Display a sleek global toast notification instead of native browser alerts.
 */
let _toastTimer = null;
function showToast(message, type = "info") {
  const el = document.getElementById("global-toast");
  if (!el) return;
  el.textContent = message;
  el.className = `toast toast-${type} show`;
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 3800);
}
window.showToast = showToast;

/**
 * API Client for VaaniAI Backend
 * Automatically attaches verified Firebase ID tokens to protected requests.
 */

const API = {
  baseUrl: "",

  async getAuthToken() {
    if (window.VaaniAuth && typeof window.VaaniAuth.getIdToken === "function") {
      return await window.VaaniAuth.getIdToken();
    }
    return null;
  },

  async authFetch(url, options = {}) {
    const token = await this.getAuthToken();
    if (!token) {
      const nextTarget = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?next=${nextTarget}`;
      throw new Error("Please sign in to continue.");
    }

    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${token}`);

    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      const nextTarget = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `/login?next=${nextTarget}`;
      throw new Error("Session expired. Please sign in again.");
    }
    return res;
  },

  async getHealth() {
    try {
      const res = await fetch(`${this.baseUrl}/api/health`);
      return await res.json();
    } catch (err) {
      console.error("Health check error:", err);
      return { status: "offline", error: err.message };
    }
  },

  async getItems(level = "", language = "") {
    const params = new URLSearchParams();
    if (level) params.append("level", level);
    if (language) params.append("language", language);

    const url = `${this.baseUrl}/api/items?${params.toString()}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch items (${res.status})`);
    return await res.json();
  },

  async getSound(symbol) {
    const url = `${this.baseUrl}/api/sounds/${encodeURIComponent(symbol)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch sound ${symbol}`);
    return await res.json();
  },

  async getAllSounds() {
    const url = `${this.baseUrl}/api/sounds`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch sounds`);
    return await res.json();
  },

  async getProfile() {
    const res = await this.authFetch(`${this.baseUrl}/api/profile`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Failed to load profile (${res.status})`);
    return data;
  },

  async updateProfile(profileData) {
    const res = await this.authFetch(`${this.baseUrl}/api/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Failed to update profile (${res.status})`);
    return data;
  },

  async analyze(formData) {
    const url = `${this.baseUrl}/api/analyze`;
    const res = await this.authFetch(url, {
      method: "POST",
      body: formData
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Analysis failed (${res.status})`);
    }
    return data;
  },

  async getProgress() {
    const url = `${this.baseUrl}/api/progress`;
    const res = await this.authFetch(url);
    if (!res.ok) throw new Error(`Failed to fetch progress`);
    return await res.json();
  },

  async getAttempt(attemptId) {
    const url = `${this.baseUrl}/api/attempts/${encodeURIComponent(attemptId)}`;
    const res = await this.authFetch(url);
    if (!res.ok) throw new Error(`Failed to fetch attempt details (${res.status})`);
    return await res.json();
  },

  async deleteAttempt(attemptId) {
    const url = `${this.baseUrl}/api/attempts/${encodeURIComponent(attemptId)}`;
    const res = await this.authFetch(url, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Failed to delete attempt (${res.status})`);
    }
    return await res.json();
  },

  async clearProgress() {
    const url = `${this.baseUrl}/api/progress`;
    const res = await this.authFetch(url, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Failed to clear history (${res.status})`);
    }
    return await res.json();
  }
};
