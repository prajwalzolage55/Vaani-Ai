"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

function sanitizeNextUrl(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//") || rawNext.startsWith("/login")) {
    return "/dashboard";
  }
  return rawNext;
}

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, configured, signInEmail, signUpEmail, signInGoogle, resetPassword, formatAuthError } =
    useAuth();
  const { showToast } = useToast();

  const nextUrl = sanitizeNextUrl(searchParams.get("next"));

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState<{ msg: string; kind: "error" | "success" } | null>(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace(nextUrl);
    }
  }, [user, loading, nextUrl, router]);

  async function handleGoogleSignIn() {
    setAlert(null);
    setBusy(true);
    try {
      const res = await signInGoogle();
      if (res.user) {
        showToast("Signed in with Google!", "success");
        router.replace(nextUrl);
      }
    } catch (err) {
      setAlert({ msg: formatAuthError(err), kind: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAlert(null);

    if (!email.trim() || !password) {
      setAlert({ msg: "Please enter both email and password.", kind: "error" });
      return;
    }

    if (mode === "signup" && password.length < 6) {
      setAlert({ msg: "Password must be at least 6 characters long.", kind: "error" });
      return;
    }

    setBusy(true);
    try {
      if (mode === "signin") {
        await signInEmail(email.trim(), password);
        showToast("Welcome back to VaaniAI!", "success");
      } else {
        await signUpEmail(name.trim(), email.trim(), password);
        showToast("Account created! Welcome to VaaniAI.", "success");
      }
      router.replace(nextUrl);
    } catch (err) {
      setAlert({ msg: formatAuthError(err), kind: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    setAlert(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setAlert({ msg: "Enter your email address first so we can send a reset link.", kind: "error" });
      return;
    }
    try {
      await resetPassword(trimmed);
      setAlert({ msg: `Password reset email sent to ${trimmed}. Check your inbox.`, kind: "success" });
    } catch (err) {
      setAlert({ msg: formatAuthError(err), kind: "error" });
    }
  }

  return (
    <main style={{ minHeight: "calc(100vh - 125px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "2.5rem 1.25rem" }}>
      <div className="ui-card" style={{ width: "100%", maxWidth: "410px", padding: "2rem" }}>
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div className="mn-brand-badge" style={{ width: "76px", height: "76px", margin: "0 auto 0.75rem" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/vaani-logo.png" alt="VaaniAI" />
          </div>
          <h1 className="ui-title" style={{ fontSize: "1.45rem", marginBottom: "0.25rem" }}>
            {mode === "signin" ? "Sign in to VaaniAI" : "Create your account"}
          </h1>
          <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", textWrap: "balance" }}>
            Practice Sanskrit pronunciation &amp; track your growth
          </p>
        </div>

        <div className="ui-segmented" style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", marginBottom: "1.25rem" }}>
          <button
            type="button"
            id="tab-signin"
            className={`ui-seg-btn ${mode === "signin" ? "active" : ""}`}
            onClick={() => {
              setMode("signin");
              setAlert(null);
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            id="tab-signup"
            className={`ui-seg-btn ${mode === "signup" ? "active" : ""}`}
            onClick={() => {
              setMode("signup");
              setAlert(null);
            }}
          >
            Create Account
          </button>
        </div>

        {!configured && (
          <div className="ui-alert ui-alert-error" style={{ marginBottom: "1rem" }}>
            Firebase web config is missing in <code>frontend/.env.local</code>.
          </div>
        )}

        {alert && (
          <div className={`ui-alert ${alert.kind === "success" ? "ui-alert-success" : "ui-alert-error"}`} id="auth-alert" role="alert" style={{ marginBottom: "1rem" }}>
            {alert.msg}
          </div>
        )}

        <button
          type="button"
          id="btn-google-signin"
          className="ui-btn ui-btn-secondary"
          disabled={!configured || busy}
          onClick={handleGoogleSignIn}
          style={{ width: "100%", minHeight: "44px", borderRadius: "var(--radius-sm)" }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", margin: "1.1rem 0", fontSize: "0.76rem", color: "var(--text-muted)" }}>
          <span style={{ flex: 1, height: "1px", background: "var(--border-hairline)" }} />
          <span>or with email</span>
          <span style={{ flex: 1, height: "1px", background: "var(--border-hairline)" }} />
        </div>

        <form id="auth-form" onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
          {mode === "signup" && (
            <div>
              <label htmlFor="auth-name" className="ui-label">
                Full Name
              </label>
              <input
                type="text"
                id="auth-name"
                className="ui-input"
                placeholder="e.g., Prajwal Zolage"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="ui-label">
              Email Address
            </label>
            <input
              type="email"
              id="auth-email"
              className="ui-input"
              placeholder="you@example.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
              <label htmlFor="auth-password" className="ui-label" style={{ marginBottom: 0 }}>
                Password
              </label>
              {mode === "signin" && (
                <button
                  type="button"
                  id="btn-forgot-password"
                  onClick={handleForgotPassword}
                  style={{ background: "none", border: "none", color: "var(--accent)", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}
                >
                  Forgot password?
                </button>
              )}
            </div>
            <input
              type="password"
              id="auth-password"
              className="ui-input"
              placeholder="Minimum 6 characters"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            id="btn-auth-submit"
            className="ui-btn ui-btn-dark"
            disabled={!configured || busy}
            style={{ width: "100%", minHeight: "44px", borderRadius: "var(--radius-sm)", marginTop: "0.25rem" }}
          >
            {busy ? "Please wait..." : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.8rem" }}>
          <Link href="/" style={{ color: "var(--text-muted)", textDecoration: "none" }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="ui-card" style={{ padding: "2rem" }}>Loading...</div>
        </main>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
