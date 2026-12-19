"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (
        toggleRef.current &&
        navRef.current &&
        !toggleRef.current.contains(e.target as Node) &&
        !navRef.current.contains(e.target as Node)
      ) {
        setMobileOpen(false);
      }
    }
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, []);

  const displayName = user?.displayName || (user?.email ? user.email.split("@")[0] : "Learner");

  async function handleLogout() {
    setDropdownOpen(false);
    await logout();
    router.push("/");
  }

  return (
    <header className="pub-header">
      <div className="pub-header-inner">
        <Link href="/" className="mn-brand" id="brand-home-link" title="VaaniAI Home">
          <span className="mn-brand-badge">वा</span>
          <span>VaaniAI</span>
        </Link>

        {/* Public Center Pill Links (Zero Practice/Free/Dashboard exposed while logged out) */}
        <nav aria-label="Primary Navigation">
          <ul ref={navRef} className={`mn-top-pills pub-nav ${mobileOpen ? "open" : ""}`} id="nav-links">
            <li>
              <Link
                href="/"
                id="nav-home"
                className={`mn-top-pill ${pathname === "/" ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/#varnamala"
                id="nav-varnamala"
                className="mn-top-pill"
                onClick={() => setMobileOpen(false)}
              >
                Alphabet
              </Link>
            </li>
            <li>
              <Link
                href="/learn"
                id="nav-learn"
                className={`mn-top-pill ${pathname === "/learn" ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                Study Hub
              </Link>
            </li>
            <li>
              <Link
                href="/panchang"
                id="nav-panchang"
                className={`mn-top-pill ${pathname === "/panchang" ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                Hindu Calendar
              </Link>
            </li>
            <li>
              <Link
                href="/scriptures"
                id="nav-scriptures"
                className={`mn-top-pill ${pathname.startsWith("/scriptures") ? "active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                Scriptures
              </Link>
            </li>
          </ul>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
          {!user ? (
            <Link href="/login" id="nav-signin-btn" className="ui-btn ui-btn-primary ui-btn-sm">
              Sign In
            </Link>
          ) : (
            <div className="pub-user-wrap" id="nav-user-menu" ref={dropdownRef}>
              <button
                type="button"
                id="nav-user-trigger"
                className="pub-user-trigger"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                onClick={() => setDropdownOpen((v) => !v)}
              >
                <span className="pub-avatar" id="nav-user-avatar">
                  {user.photoURL && /^https?:\/\//i.test(user.photoURL) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    displayName.charAt(0).toUpperCase()
                  )}
                </span>
                <span id="nav-user-name">{displayName}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              <div className={`pub-dropdown ${dropdownOpen ? "open" : ""}`} id="nav-user-dropdown">
                <Link href="/dashboard" className="pub-dropdown-item" onClick={() => setDropdownOpen(false)}>
                  Open Studio
                </Link>
                <Link href="/profile" className="pub-dropdown-item" onClick={() => setDropdownOpen(false)}>
                  My Profile
                </Link>
                <div style={{ height: "1px", background: "var(--border-hairline)", margin: "0.25rem 0" }} />
                <button
                  type="button"
                  id="nav-logout-btn"
                  className="pub-dropdown-item danger"
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          <button
            ref={toggleRef}
            type="button"
            id="nav-toggle"
            className="pub-mobile-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
