/**
 * Learner Profile & Personal Growth Controller for VaaniAI
 */

document.addEventListener("DOMContentLoaded", async () => {
  const avatarEl = document.getElementById("profile-avatar-lg");
  const displayNameEl = document.getElementById("profile-display-name");
  const providerBadgeEl = document.getElementById("profile-provider-badge");
  const emailEl = document.getElementById("profile-email");
  const memberSinceEl = document.getElementById("profile-member-since");
  const goalProgressTextEl = document.getElementById("profile-goal-progress-text");
  const goalBarEl = document.getElementById("profile-goal-bar");
  const planNameEl = document.getElementById("profile-plan-name");
  const quotaTextEl = document.getElementById("profile-quota-text");

  const growthAttemptsEl = document.getElementById("growth-attempts");
  const growthAvgEl = document.getElementById("growth-avg");
  const growthBestEl = document.getElementById("growth-best");
  const growthTrendEl = document.getElementById("growth-trend");
  const growthStreakEl = document.getElementById("growth-streak");
  const growthWeakVargaEl = document.getElementById("growth-weak-varga");

  const profileForm = document.getElementById("profile-form");
  const inpDisplayName = document.getElementById("inp-display-name");
  const inpDailyGoal = document.getElementById("inp-daily-goal");
  const inpLanguage = document.getElementById("inp-language");
  const inpLevel = document.getElementById("inp-level");
  const inpBio = document.getElementById("inp-bio");
  const saveBtn = document.getElementById("btn-save-profile");
  const signOutBtn = document.getElementById("btn-profile-signout");
  const alertBox = document.getElementById("profile-save-alert");

  function showAlert(msg, isSuccess = true) {
    if (!alertBox) return;
    alertBox.textContent = msg;
    alertBox.className = "auth-alert " + (isSuccess ? "auth-alert-success" : "auth-alert-error");
    alertBox.style.display = "block";
  }

  function renderProfile(profile, growth, quota) {
    const name = profile.display_name || "Sanskrit Learner";
    if (displayNameEl) displayNameEl.textContent = name;
    if (emailEl) emailEl.textContent = profile.email || "No email";

    if (providerBadgeEl) {
      const provider = (profile.auth_provider || "password").toLowerCase();
      providerBadgeEl.textContent = provider.includes("google") ? "Google Account" : "Email Account";
    }

    if (memberSinceEl && profile.created_at) {
      try {
        const dt = new Date(profile.created_at);
        memberSinceEl.textContent = `Member since ${dt.toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" })}`;
      } catch (e) {
        memberSinceEl.textContent = "";
      }
    }

    if (avatarEl) {
      avatarEl.textContent = "";
      if (profile.photo_url && /^https?:\/\//i.test(profile.photo_url)) {
        const img = document.createElement("img");
        img.src = profile.photo_url;
        img.alt = name;
        img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;";
        avatarEl.appendChild(img);
      } else {
        avatarEl.textContent = name.charAt(0).toUpperCase();
      }
    }

    // Form fields
    if (inpDisplayName) inpDisplayName.value = name;
    if (inpDailyGoal) inpDailyGoal.value = profile.daily_goal || 5;
    if (inpLanguage) inpLanguage.value = profile.preferred_language || "sanskrit";
    if (inpLevel) inpLevel.value = profile.level || "beginner";
    if (inpBio) inpBio.value = profile.bio || "";

    // Growth metrics
    const g = growth || {};
    const total = g.total_attempts || 0;
    const goal = profile.daily_goal || 5;
    const todayCount = g.today_attempts || 0;
    const pct = Math.min(100, Math.round((todayCount / goal) * 100));

    if (goalProgressTextEl) goalProgressTextEl.textContent = `${todayCount} / ${goal} today`;
    if (goalBarEl) goalBarEl.style.width = `${pct}%`;

    if (growthAttemptsEl) growthAttemptsEl.textContent = total;
    if (growthAvgEl) growthAvgEl.textContent = total > 0 ? `${g.average_score}%` : "--";
    if (growthBestEl) growthBestEl.textContent = total > 0 ? `${g.best_score}%` : "--";

    if (growthTrendEl) {
      if (total < 2) {
        growthTrendEl.textContent = total === 1 ? "Baseline set" : "--";
      } else {
        const delta = g.improvement_delta || 0;
        const sign = delta > 0 ? "+" : "";
        growthTrendEl.textContent = `${sign}${delta}%`;
        growthTrendEl.style.color = delta >= 0 ? "var(--status-clean)" : "var(--status-error)";
      }
    }

    if (growthStreakEl) {
      const days = g.streak_days || 0;
      growthStreakEl.textContent = `${days} day${days === 1 ? "" : "s"}`;
    }

    if (growthWeakVargaEl) {
      growthWeakVargaEl.textContent = g.weakest_varga || "None yet";
    }

    if (quota) {
      if (planNameEl) planNameEl.textContent = quota.plan_name || "Free Starter";
      if (quotaTextEl) quotaTextEl.textContent = `${quota.used_today || 0} / ${quota.daily_limit || 10} AI today`;
    }
  }

  try {
    await window.VaaniAuth.waitForAuthReady();
    const data = await API.getProfile();
    renderProfile(data.profile || {}, data.growth || {}, data.quota || null);
  } catch (err) {
    console.error("Failed to load profile:", err);
    showAlert(`Could not load profile: ${err.message}`, false);
  }

  if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (alertBox) alertBox.style.display = "none";
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";

      try {
        const payload = {
          display_name: inpDisplayName.value.trim(),
          daily_goal: parseInt(inpDailyGoal.value, 10) || 5,
          preferred_language: inpLanguage.value,
          level: inpLevel.value,
          bio: inpBio.value.trim()
        };
        const res = await API.updateProfile(payload);
        renderProfile(res.profile || {}, res.growth || {}, res.quota || null);

        localStorage.setItem("vaani_lang", payload.preferred_language);
        localStorage.setItem("vaani_level", payload.level);
        localStorage.setItem("vaani_username", payload.display_name);

        const navName = document.getElementById("nav-user-name");
        if (navName) navName.textContent = payload.display_name;

        showAlert("Profile saved successfully!", true);
      } catch (err) {
        showAlert(`Failed to save profile: ${err.message}`, false);
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Profile Changes";
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      await window.VaaniAuth.logout();
    });
  }
});
