"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useAdminProfile } from "@/context/AdminProfileContext";

const RAIL_LINKS = [
  {
    href: "/dashboard",
    id: "sidebar-dashboard",
    label: "Dashboard",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <rect x="3" y="3" width="7" height="9" rx="2" />
        <rect x="14" y="3" width="7" height="5" rx="2" />
        <rect x="14" y="12" width="7" height="9" rx="2" />
        <rect x="3" y="16" width="7" height="5" rx="2" />
      </svg>
    ),
  },
  {
    href: "/practice",
    id: "sidebar-practice",
    label: "Practice",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      </svg>
    ),
  },
  {
    href: "/free",
    id: "sidebar-free",
    label: "Free Mode",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    href: "/translator",
    id: "sidebar-translator",
    label: "Translator",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <path d="m5 8 6 6" />
        <path d="m4 14 6-6 2-3" />
        <path d="M2 5h12" />
        <path d="m22 22-5-10-5 10" />
        <path d="M14 18h6" />
      </svg>
    ),
  },
  {
    href: "/profile",
    id: "sidebar-profile",
    label: "Profile & Growth",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

const RESOURCE_LINKS = [
  {
    href: "/scriptures",
    label: "Scriptures",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    href: "/panchang",
    label: "Hindu Calendar",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    href: "/learn",
    label: "Study Hub",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      </svg>
    ),
  },
  {
    href: "/",
    label: "Home",
    icon: (
      <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
];

interface WorkspaceSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function WorkspaceSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const { role } = useAdminProfile();

  async function handleLogout() {
    onCloseMobile();
    await logout();
    router.push("/");
  }

  return (
    <>
      <div
        className={`mn-sidebar-backdrop ${mobileOpen ? "mobile-open" : ""}`}
        aria-hidden="true"
        onClick={onCloseMobile}
      />

      <aside
        className={`mn-sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
        aria-label="Workspace Sidebar"
      >
        {/* Top Brand + Minimize / Maximize Toggle */}
        <div className="mn-sidebar-head">
          <Link href="/" className="mn-brand" title="VaaniAI Home" onClick={onCloseMobile}>
            <span className="mn-brand-badge">वा</span>
            <span className="mn-sidebar-label">VaaniAI</span>
          </Link>

          <button
            type="button"
            id="sidebar-toggle-btn"
            className="mn-sidebar-toggle"
            aria-label={collapsed ? "Maximize sidebar" : "Minimize sidebar"}
            aria-expanded={!collapsed}
            title={collapsed ? "Maximize sidebar" : "Minimize sidebar"}
            onClick={onToggleCollapse}
          >
            {collapsed ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            )}
          </button>
        </div>

        {/* Studio Navigation */}
        <div>
          <div className="mn-sidebar-group-label">Studio</div>
          <nav className="mn-sidebar-nav" aria-label="Workspace Tools">
            {RAIL_LINKS.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  id={item.id}
                  title={item.label}
                  aria-label={item.label}
                  onClick={onCloseMobile}
                  className={`mn-sidebar-item ${isActive ? "active" : ""}`}
                >
                  {item.icon}
                  <span className="mn-sidebar-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mn-sidebar-divider" />

        {/* Administration — shown only when backend confirms role === "admin" */}
        {role === "admin" && (
          <div>
            <div className="mn-sidebar-group-label">Administration</div>
            <nav className="mn-sidebar-nav" aria-label="Administration">
              <Link
                href="/admin"
                id="sidebar-admin"
                title="Admin Control Panel"
                aria-label="Admin Control Panel"
                onClick={onCloseMobile}
                className={`mn-sidebar-item ${pathname === "/admin" || pathname.startsWith("/admin/") ? "active" : ""}`}
              >
                <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span className="mn-sidebar-label">Admin</span>
              </Link>
            </nav>
          </div>
        )}

        <div className="mn-sidebar-divider" />

        {/* Explore Resources */}
        <div>
          <div className="mn-sidebar-group-label">Explore</div>
          <nav className="mn-sidebar-nav" aria-label="Explore Resources">
            {RESOURCE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                onClick={onCloseMobile}
                className="mn-sidebar-item"
              >
                {item.icon}
                <span className="mn-sidebar-label">{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="mn-sidebar-footer">
          <button
            type="button"
            id="sidebar-logout-btn"
            title="Sign Out"
            aria-label="Sign Out"
            className="mn-sidebar-item"
            onClick={handleLogout}
          >
            <svg className="ui-icon ui-icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="mn-sidebar-label">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
