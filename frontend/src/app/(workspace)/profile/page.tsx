"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { VaaniApi } from "@/lib/api";
import type { GrowthSummary, UserProfile } from "@/types/vaani";

const COMMON_TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Australia/Sydney",
];

function browserTimezone(): string {
  try {
    const iana = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (iana && iana.includes("/")) return iana;
  } catch {
    // fall through to offset
  }
  const mins = -new Date().getTimezoneOffset();
  const sign = mins >= 0 ? "+" : "-";
  const abs = Math.abs(mins);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const { getIdToken, logout } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [growth, setGrowth] = useState<GrowthSummary | null>(null);

  const [displayName, setDisplayName] = useState("");
  const [dailyGoal, setDailyGoal] = useState(5);
  const [language, setLanguage] = useState("sanskrit");
  const [level, setLevel] = useState("beginner");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [bio, setBio] = useState("");
  const [detectedTz, setDetectedTz] = useState("");
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ msg: string; ok: boolean } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDetectedTz(browserTimezone()), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const token = await getIdToken();
        if (!token) return;
        const data = await VaaniApi.getProfile(token);
        if (!active) return;
        const prof: UserProfile = data.profile || {};
        setProfile(prof);
        setGrowth(data.growth || null);
        setDisplayName(prof.display_name || "Sanskrit Learner");
        setDailyGoal(prof.daily_goal || 5);
        setLanguage(prof.preferred_language || "sanskrit");
        setLevel(prof.level || "beginner");
        setTimezone(prof.timezone || "Asia/Kolkata");
        setBio(prof.bio || "");
      } catch (err) {
        if (!active) return;
        setAlert({ msg: `Could not load profile: ${(err as Error).message}`, ok: false });
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [getIdToken]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAlert(null);
    setSaving(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const payload = {
        display_name: displayName.trim(),
        daily_goal: Number(dailyGoal) || 5,
        preferred_language: language,
        level,
        timezone,
        bio: bio.trim(),
      };
      const res = await VaaniApi.updateProfile(token, payload);
      setProfile(res.profile || null);
      setGrowth(res.growth || null);
      try {
        localStorage.setItem("vaani_lang", payload.preferred_language);
        localStorage.setItem("vaani_level", payload.level);
        localStorage.setItem("vaani_username", payload.display_name);
      } catch {
        // ignore
      }
      setAlert({ msg: "Profile saved successfully!", ok: true });
    } catch (err) {
      setAlert({ msg: `Failed to save profile: ${(err as Error).message}`, ok: false });
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await logout();
    router.push("/");
  }

  const name = profile?.display_name || displayName || "Learner";
  const providerLabel = (profile?.auth_provider || "password").toLowerCase().includes("google")
    ? "Google Account"
    : "Email Account";
  let memberSince = "Member since --";
  if (profile?.created_at) {
    try {
      const dt = new Date(profile.created_at);
      memberSince = `Member since ${dt.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" })}`;
    } catch {
      // keep default
    }
  }

  const total = growth?.total_attempts || 0;
  const goal = profile?.daily_goal || dailyGoal || 5;
  const todayCount = growth?.today_attempts || 0;
  const goalPct = Math.min(100, Math.round((todayCount / Math.max(1, goal)) * 100));
  const delta = growth?.improvement_delta || 0;
  const trendLabel = total < 2 ? (total === 1 ? "Baseline set" : "--") : `${delta > 0 ? "+" : ""}${delta}%`;
  const days = growth?.streak_days || 0;
  const tzOptions = Array.from(new Set([...COMMON_TIMEZONES, detectedTz, timezone].filter(Boolean)));

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="ui-title" style={{ fontSize: "1.75rem", marginBottom: "0.2rem" }}>
            Profile &amp; Preferences
          </h1>
          <p className="ui-subtitle" style={{ fontSize: "0.9rem" }}>
            Manage your daily practice goal and studio defaults.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Link href="/dashboard" className="ui-btn ui-btn-secondary ui-btn-sm">
            Analytics
          </Link>
          <Link href="/practice" className="ui-btn ui-btn-primary ui-btn-sm">
            Practice
          </Link>
        </div>
      </div>

      {/* Identity Card */}
      <div className="ui-card" style={{ marginBottom: "1.25rem", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            id="profile-avatar-lg"
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              background: "var(--text-primary)",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "1.3rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {profile?.photo_url && /^https?:\/\//i.test(profile.photo_url) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.photo_url} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexWrap: "wrap" }}>
              <h2 id="profile-display-name" className="ui-title" style={{ fontSize: "1.25rem" }}>
                {profile ? name : "Loading..."}
              </h2>
              <span style={{ fontSize: "0.72rem", fontWeight: 600, padding: "0.18rem 0.6rem", borderRadius: "999px", background: "var(--bg-muted)", color: "var(--text-secondary)" }}>
                {providerLabel}
              </span>
            </div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
              {profile?.email || "--"} • {memberSince}
            </div>
          </div>
        </div>

        <div style={{ minWidth: "220px", flex: "0 1 260px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", fontWeight: 600, marginBottom: "0.35rem" }}>
            <span>Today&apos;s Goal</span>
            <span id="profile-goal-progress-text">{todayCount} / {goal}</span>
          </div>
          <div style={{ height: "8px", background: "var(--bg-muted)", borderRadius: "999px", overflow: "hidden" }}>
            <div id="profile-goal-bar" style={{ height: "100%", width: `${goalPct}%`, background: "var(--accent)", transition: "width 0.35s ease" }} />
          </div>
        </div>
      </div>

      {/* 4 Clean Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "1rem", marginBottom: "1.25rem" }}>
        <div className="ui-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", fontWeight: 500 }}>Attempts</div>
          <div style={{ fontSize: "1.55rem", fontWeight: 600, marginTop: "0.2rem" }}>{total}</div>
        </div>
        <div className="ui-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", fontWeight: 500 }}>Average Score</div>
          <div style={{ fontSize: "1.55rem", fontWeight: 600, marginTop: "0.2rem" }}>{total > 0 ? `${growth?.average_score}%` : "--"}</div>
        </div>
        <div className="ui-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", fontWeight: 500 }}>Best Score</div>
          <div style={{ fontSize: "1.55rem", fontWeight: 600, color: "var(--success)", marginTop: "0.2rem" }}>{total > 0 ? `${growth?.best_score}%` : "--"}</div>
        </div>
        <div className="ui-card" style={{ padding: "1.1rem 1.25rem" }}>
          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", fontWeight: 500 }}>Streak / Trend</div>
          <div style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--accent)", marginTop: "0.25rem" }}>
            {days}d • {trendLabel}
          </div>
        </div>
      </div>

      {/* Form Card */}
      <div className="ui-card">
        <h3 className="ui-title" style={{ fontSize: "1.15rem", marginBottom: "0.25rem" }}>
          Studio Calibration
        </h3>
        <p className="ui-subtitle" style={{ fontSize: "0.86rem", marginBottom: "1.25rem" }}>
          Updates your Practice defaults and daily target.
        </p>

        {alert && (
          <div className={`ui-alert ${alert.ok ? "ui-alert-success" : "ui-alert-error"}`} style={{ marginBottom: "1rem" }}>
            {alert.msg}
          </div>
        )}

        <form id="profile-form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <div>
              <label htmlFor="inp-display-name" className="ui-label">Display Name</label>
              <input type="text" id="inp-display-name" className="ui-input" required value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>

            <div>
              <label htmlFor="inp-daily-goal" className="ui-label">Daily Goal (Attempts)</label>
              <input type="number" id="inp-daily-goal" className="ui-input" min={1} max={50} value={dailyGoal} onChange={(e) => setDailyGoal(Number(e.target.value))} />
            </div>

            <div>
              <label htmlFor="inp-language" className="ui-label">Preferred Curriculum</label>
              <select id="inp-language" className="ui-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="sanskrit">Sanskrit Classical</option>
                <option value="hindi">Hindi Standard</option>
              </select>
            </div>

            <div>
              <label htmlFor="inp-level" className="ui-label">Mastery Level</label>
              <select id="inp-level" className="ui-select" value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
              </select>
            </div>

            <div>
              <label htmlFor="inp-timezone" className="ui-label">Local Timezone (Streak &amp; Daily Goal)</label>
              <select id="inp-timezone" className="ui-select" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {tzOptions.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz === detectedTz && tz !== "Asia/Kolkata" ? `${tz} (detected)` : tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="inp-bio" className="ui-label">Learning Goal</label>
            <textarea
              id="inp-bio"
              rows={2}
              className="ui-textarea"
              placeholder="e.g., Mastering Bhagavad Gītā pronunciation"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", paddingTop: "0.25rem" }}>
            <button type="submit" id="btn-save-profile" className="ui-btn ui-btn-dark" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" id="btn-profile-signout" className="ui-btn ui-btn-danger" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
