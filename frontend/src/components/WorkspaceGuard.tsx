"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AdminProfileProvider } from "@/context/AdminProfileContext";
import WorkspaceSidebar from "@/components/WorkspaceSidebar";

const PAGE_TITLES: Array<{ prefix: string; title: string }> = [
  { prefix: "/dashboard", title: "Dashboard" },
  { prefix: "/practice", title: "Practice Studio" },
  { prefix: "/free", title: "Free Mode" },
  { prefix: "/translator", title: "Sanskrit Translator" },
  { prefix: "/profile", title: "Profile & Growth" },
  { prefix: "/admin/users", title: "Admin · Users" },
  { prefix: "/admin/content", title: "Admin · Content" },
  { prefix: "/admin/activity", title: "Admin · Activity" },
  { prefix: "/admin/audit", title: "Admin · Audit Log" },
  { prefix: "/admin", title: "Admin Control Panel" },
];

function resolvePageTitle(pathname: string): string {
  const match = PAGE_TITLES.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );
  return match?.title || "VaaniAI Studio";
}

export default function WorkspaceGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem("vaani_sidebar_collapsed") === "true") {
          setSidebarCollapsed(true);
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  function toggleSidebar() {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("vaani_sidebar_collapsed", String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  useEffect(() => {
    if (!loading && !user) {
      const nextParam = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?next=${nextParam}`);
    }
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
        }}
      >
        <div className="ui-card" style={{ textAlign: "center", padding: "2rem 2.5rem" }}>
          <div className="spinner" />
          <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
            Opening VaaniAI Studio...
          </div>
        </div>
      </div>
    );
  }

  const displayName = user.displayName || (user.email ? user.email.split("@")[0] : "Learner");

  return (
    <AdminProfileProvider>
      <div className="mn-workspace-root">
        <WorkspaceSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`mn-main-wrap ${sidebarCollapsed ? "collapsed" : ""}`}>
        <header className="mn-topbar">
          <button
            type="button"
            className="mn-circle-icon-btn mn-mobile-sidebar-btn"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div className="mn-topbar-title" aria-current="page">
            {resolvePageTitle(pathname || "/dashboard")}
          </div>

          <div className="mn-topbar-actions">
            <Link href="/scriptures" className="mn-circle-icon-btn" title="Tree of Scriptures" aria-label="Scriptures">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </Link>
            <Link href="/panchang" className="mn-circle-icon-btn" title="Hindu Calendar (Panchang)" aria-label="Hindu Calendar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </Link>
            <Link href="/learn" className="mn-circle-icon-btn" title="Study Hub" aria-label="Study Hub">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              </svg>
            </Link>
            <Link href="/profile" className="mn-circle-icon-btn" title="Preferences" aria-label="Preferences">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </Link>
            <Link href="/profile" className="mn-circle-avatar-lime" title={displayName}>
              {user.photoURL && /^https?:\/\//i.test(user.photoURL) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.photoURL} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </Link>
          </div>
        </header>

          <main className="mn-content">{children}</main>
        </div>
      </div>
    </AdminProfileProvider>
  );
}
