"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminErrorText, useAdminApi } from "@/hooks/useAdminApi";
import { useToast } from "@/context/ToastContext";
import type { AdminOverviewResponse } from "@/types/admin";

const KPI_LABELS: { key: keyof AdminOverviewResponse["stats"]; label: string }[] = [
  { key: "total_users", label: "Total Users" },
  { key: "active_users_7d", label: "Active (7d)" },
  { key: "active_users_30d", label: "Active (30d)" },
  { key: "total_attempts", label: "Practice Attempts" },
  { key: "total_translations", label: "Translations" },
  { key: "attempts_today", label: "Attempts Today" },
  { key: "translations_today", label: "Translations Today" },
  { key: "average_score", label: "Avg. Score" },
  { key: "admin_count", label: "Admins" },
  { key: "suspended_count", label: "Suspended" },
  { key: "translation_cache_size", label: "Cache Entries" },
];

const HEALTH_LABELS: { key: keyof AdminOverviewResponse["health"]; label: string }[] = [
  { key: "supabase_connected", label: "Supabase" },
  { key: "gemini_configured", label: "Gemini" },
  { key: "groq_configured", label: "Groq" },
  { key: "openrouter_configured", label: "OpenRouter" },
  { key: "firebase_admin_configured", label: "Firebase Admin" },
];

export default function AdminOverviewPage() {
  const { get, mutate } = useAdminApi();
  const { showToast } = useToast();
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [clearConfirm, setClearConfirm] = useState("");
  const [showClearModal, setShowClearModal] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await get<AdminOverviewResponse>("/overview"));
    } catch (err) {
      setError(adminErrorText(err));
    } finally {
      setLoading(false);
    }
  }, [get]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function clearCache() {
    if (clearConfirm.trim().toUpperCase() !== "CLEAR") {
      showToast("Type CLEAR to confirm clearing the translation cache.", "error");
      return;
    }
    setBusy("cache");
    try {
      const res = await mutate<{ rows_deleted: number }>("POST", "/cache/clear", { confirm: true });
      showToast(`Cleared ${res.rows_deleted} cached translation entries.`, "success");
      setShowClearModal(false);
      setClearConfirm("");
      await load();
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy("");
    }
  }

  async function toggleMaintenance() {
    setBusy("maintenance");
    try {
      const settingsRes = await get<{ settings: Record<string, unknown> }>("/settings");
      const current = settingsRes.settings?.maintenance_mode;
      const enabled = !(
        current &&
        typeof current === "object" &&
        "enabled" in current &&
        Boolean(current.enabled)
      );
      await mutate("PUT", "/settings/maintenance_mode", { value: { enabled } });
      showToast(enabled ? "Maintenance mode flag enabled." : "Maintenance mode flag disabled.", "success");
      await load();
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy("");
    }
  }

  async function clearExpiredRateLimits() {
    setBusy("rate");
    try {
      const res = await mutate<{ rows_deleted: number }>("POST", "/rate-limits/clear-expired");
      showToast(`Removed ${res.rows_deleted} expired rate-limit buckets.`, "success");
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      {error && <div className="ui-alert ui-alert-error">{error}</div>}
      {loading && !data ? (
        <div className="ui-card admin-empty">Loading platform overview...</div>
      ) : data ? (
        <>
          <div className="ui-card">
            <div className="admin-card-head">
              <div>
                <div className="admin-card-title">Platform KPIs</div>
                <div className="admin-card-sub">Live counts from Supabase (never cached)</div>
              </div>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => void load()}>
                Refresh
              </button>
            </div>
            <div className="admin-kpi-grid">
              {KPI_LABELS.map(({ key, label }) => (
                <div className="admin-kpi" key={key}>
                  <div className="admin-kpi-label">{label}</div>
                  <div className="admin-kpi-value">{data.stats[key]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="ui-card">
            <div className="admin-card-head">
              <div>
                <div className="admin-card-title">System Health</div>
                <div className="admin-card-sub">Configuration status only — secrets are never returned</div>
              </div>
            </div>
            <div className="admin-health-grid">
              {HEALTH_LABELS.map(({ key, label }) => {
                const ok = data.health[key];
                return (
                  <span className={`admin-pill ${ok ? "" : "off"}`} key={key}>
                    <span className="admin-pill-dot" />
                    {label}: {ok ? "Ready" : "Not configured"}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="ui-card">
            <div className="admin-card-head">
              <div>
                <div className="admin-card-title">Quick Actions</div>
                <div className="admin-card-sub">Destructive actions require explicit confirmation and are audited</div>
              </div>
            </div>
            <div className="admin-actions-stack">
              <button
                type="button"
                className="ui-btn ui-btn-danger ui-btn-sm"
                disabled={Boolean(busy)}
                onClick={() => setShowClearModal(true)}
              >
                Clear Translation Cache
              </button>
              <button
                type="button"
                className="ui-btn ui-btn-secondary ui-btn-sm"
                disabled={Boolean(busy)}
                onClick={() => void toggleMaintenance()}
              >
                {busy === "maintenance" ? "Updating..." : "Toggle Maintenance Mode"}
              </button>
              <button
                type="button"
                className="ui-btn ui-btn-ghost ui-btn-sm"
                disabled={Boolean(busy)}
                onClick={() => void clearExpiredRateLimits()}
              >
                {busy === "rate" ? "Cleaning..." : "Clear Expired Rate Limits"}
              </button>
            </div>
          </div>
        </>
      ) : null}

      {showClearModal && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Clear translation cache"
          onClick={() => setShowClearModal(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div className="admin-modal-title">Clear Translation Cache</div>
              <button
                type="button"
                className="ui-btn ui-btn-ghost ui-btn-sm"
                onClick={() => setShowClearModal(false)}
              >
                Close
              </button>
            </div>
            <p className="ui-subtitle">
              This removes every cached translation in Supabase and in backend memory. Future requests will call
              the AI providers again. Type <strong>CLEAR</strong> to continue.
            </p>
            <div style={{ marginTop: "1rem" }}>
              <label className="ui-label" htmlFor="admin-cache-confirm">Confirmation text</label>
              <input
                id="admin-cache-confirm"
                className="ui-input"
                value={clearConfirm}
                onChange={(e) => setClearConfirm(e.target.value)}
                placeholder="CLEAR"
                autoComplete="off"
              />
            </div>
            <div className="admin-form-actions">
              <button type="button" className="ui-btn ui-btn-ghost" onClick={() => setShowClearModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="ui-btn ui-btn-danger"
                disabled={busy === "cache" || clearConfirm.trim().toUpperCase() !== "CLEAR"}
                onClick={() => void clearCache()}
              >
                {busy === "cache" ? "Clearing..." : "Clear Cache"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
