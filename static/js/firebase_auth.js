/**
 * VaaniAI Firebase Authentication & Session Sync (ES Module)
 * Supports Email/Password and Google OAuth, and exposes window.VaaniAuth.
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as fbUpdateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const cfgEl = document.getElementById("firebase-config-json");
const firebaseConfig = cfgEl ? JSON.parse(cfgEl.textContent || "{}") : (window.VAANI_FIREBASE_CONFIG || {});

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

try {
  if (firebaseConfig.measurementId) {
    getAnalytics(app);
  }
} catch (err) {
  console.debug("Firebase Analytics skipped:", err);
}

let resolveReady;
const authReadyPromise = new Promise((resolve) => {
  resolveReady = resolve;
});
let initialized = false;
let currentUserRef = null;

function formatAuthError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your details and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters long.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before finishing.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google popup. Redirecting to Google sign-in...";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Auth settings. Add it in Firebase Console -> Authentication -> Settings.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled yet in Firebase Console -> Authentication -> Sign-in method.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    default:
      return err?.message || "Authentication failed. Please try again.";
  }
}

async function syncServerSession(user, displayNameOverride = "") {
  if (!user) return null;
  const idToken = await user.getIdToken();
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${idToken}`
    },
    body: JSON.stringify({
      id_token: idToken,
      display_name: displayNameOverride || user.displayName || ""
    })
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Could not verify session with server.");
  }

  // Sync learner preferences locally
  if (data.profile) {
    if (data.profile.preferred_language) {
      localStorage.setItem("vaani_lang", data.profile.preferred_language);
    }
    if (data.profile.level) {
      localStorage.setItem("vaani_level", data.profile.level);
    }
    if (data.profile.display_name) {
      localStorage.setItem("vaani_username", data.profile.display_name);
    }
  }
  return data;
}

function _renderAvatarNode(el, user, name) {
  if (!el) return;
  el.textContent = "";
  if (user && user.photoURL && /^https?:\/\//i.test(user.photoURL)) {
    const img = document.createElement("img");
    img.src = user.photoURL;
    img.alt = name;
    img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;";
    el.appendChild(img);
  } else {
    el.textContent = name.charAt(0).toUpperCase();
  }
}

function renderNavbarAuth(user) {
  const signInBtn = document.getElementById("nav-signin-btn");
  const userMenuWrap = document.getElementById("nav-user-menu");
  const userNameEl = document.getElementById("nav-user-name");
  const userAvatarEl = document.getElementById("nav-user-avatar");
  const sidebarNameEl = document.getElementById("sidebar-user-name");
  const sidebarAvatarEl = document.getElementById("sidebar-user-avatar");

  if (!signInBtn || !userMenuWrap) return;

  if (user) {
    signInBtn.style.display = "none";
    userMenuWrap.style.display = "inline-flex";
    const name = user.displayName || (user.email ? user.email.split("@")[0] : "Learner");
    if (userNameEl) userNameEl.textContent = name;
    if (sidebarNameEl) sidebarNameEl.textContent = name;
    _renderAvatarNode(userAvatarEl, user, name);
    _renderAvatarNode(sidebarAvatarEl, user, name);
  } else {
    signInBtn.style.display = "inline-flex";
    userMenuWrap.style.display = "none";
  }
}

// Handle Google redirect sign-in if popup was blocked
getRedirectResult(auth)
  .then(async (result) => {
    if (result && result.user) {
      await syncServerSession(result.user);
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next") || "/dashboard";
      if (window.location.pathname === "/login") {
        window.location.href = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      }
    }
  })
  .catch((err) => {
    console.warn("Google redirect sign-in error:", err);
  });

const PROTECTED_PATHS = ["/practice", "/free", "/dashboard", "/profile"];

onAuthStateChanged(auth, async (user) => {
  currentUserRef = user || null;
  renderNavbarAuth(currentUserRef);

  if (!initialized) {
    initialized = true;
    resolveReady(currentUserRef);
  }

  // If user is on a protected page but Firebase has no signed-in user, redirect to login
  if (!user && PROTECTED_PATHS.includes(window.location.pathname)) {
    const nextTarget = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `/login?next=${nextTarget}`;
  }

  window.dispatchEvent(new CustomEvent("vaani:auth-changed", { detail: { user: currentUserRef } }));
});

const VaaniAuth = {
  waitForAuthReady() {
    return authReadyPromise;
  },

  getCurrentUser() {
    return currentUserRef || auth.currentUser;
  },

  async getIdToken(forceRefresh = false) {
    await authReadyPromise;
    const user = auth.currentUser || currentUserRef;
    if (!user) return null;
    return await user.getIdToken(forceRefresh);
  },

  syncServerSession,
  formatAuthError,

  async signInEmail(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const sessionData = await syncServerSession(cred.user);
    return { user: cred.user, sessionData };
  },

  async signUpEmail(name, email, password) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
      await fbUpdateProfile(cred.user, { displayName: name });
    }
    const sessionData = await syncServerSession(cred.user, name);
    return { user: cred.user, sessionData };
  },

  async signInGoogle() {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const sessionData = await syncServerSession(cred.user);
      return { user: cred.user, sessionData };
    } catch (err) {
      if (err?.code === "auth/popup-blocked") {
        await signInWithRedirect(auth, googleProvider);
        return { redirected: true };
      }
      throw err;
    }
  },

  async resetPassword(email) {
    await sendPasswordResetEmail(auth, email);
  },

  async logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.warn("Server logout error:", e);
    }
    await signOut(auth);
    window.location.href = "/";
  }
};

window.VaaniAuth = VaaniAuth;

// Wire navbar logout button & dropdown toggle
document.addEventListener("DOMContentLoaded", () => {
  const userTrigger = document.getElementById("nav-user-trigger");
  const userDropdown = document.getElementById("nav-user-dropdown");
  const logoutBtn = document.getElementById("nav-logout-btn");
  const sidebarLogoutBtn = document.getElementById("sidebar-logout-btn");

  if (userTrigger && userDropdown) {
    userTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = userDropdown.classList.toggle("open");
      userTrigger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", (e) => {
      if (!userTrigger.contains(e.target) && !userDropdown.contains(e.target)) {
        userDropdown.classList.remove("open");
        userTrigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  [logoutBtn, sidebarLogoutBtn].forEach((btn) => {
    if (btn) {
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        await VaaniAuth.logout();
      });
    }
  });
});
