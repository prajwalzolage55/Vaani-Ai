"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const LEARN_MENU_ITEMS = [
  { href: "/alphabet", title: "Sanskrit Alphabet", desc: "All vowels, consonants, and 14 Shiva Sutras." },
  { href: "/#speech-studio", title: "Speech Studio", desc: "Pronunciation contrasts and vocal tract guide." },
  { href: "/#explore", title: "Translator", desc: "English, Hindi, Marathi, and Sanskrit." },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const learnRef = useRef<HTMLLIElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (learnRef.current && !learnRef.current.contains(e.target as Node)) setLearnOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setDropdownOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLearnOpen(false);
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("click", onOutside);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onOutside);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  async function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    await logout();
    router.push("/");
  }

  const displayName = user?.displayName || (user?.email ? user.email.split("@")[0] : "Learner");

  return (
    <>
      <header className={`lp-header ${scrolled ? "scrolled" : ""}`}>
        <div className="lp-header-inner">
          <Link href="/" className="lp-brand" id="brand-home-link" title="VaaniAI Home">
            <span className="lp-brand-mark" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/vaani-logo.png" alt="VaaniAI" />
            </span>
            <span>VaaniAI</span>
          </Link>

          <nav aria-label="Primary Navigation">
            <ul className="lp-nav-list" id="nav-links">
              <li>
                <Link href="/" id="nav-home" className={`lp-nav-link ${pathname === "/" ? "active" : ""}`}>
                  Home
                </Link>
              </li>

              <li className="lp-nav-dropdown-wrap" ref={learnRef}>
                <button
                  type="button"
                  id="nav-learn-menu"
                  className={`lp-nav-trigger ${pathname === "/alphabet" ? "active" : ""}`}
                  aria-expanded={learnOpen}
                  aria-haspopup="true"
                  onClick={() => setLearnOpen((v) => !v)}
                >
                  <span>Learn</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {learnOpen && (
                  <div className="lp-nav-dropdown" role="menu">
                    {LEARN_MENU_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        role="menuitem"
                        className="lp-nav-dropdown-item"
                        onClick={() => setLearnOpen(false)}
                      >
                        <span className="lp-nav-dropdown-title">{item.title}</span>
                        <span className="lp-nav-dropdown-desc">{item.desc}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </li>

              <li>
                <Link href="/learn" id="nav-learn" className={`lp-nav-link ${pathname === "/learn" ? "active" : ""}`}>
                  Study Hub
                </Link>
              </li>
              <li>
                <Link href="/panchang" id="nav-panchang" className={`lp-nav-link ${pathname === "/panchang" ? "active" : ""}`}>
                  Calendar
                </Link>
              </li>
              <li>
                <Link href="/scriptures" id="nav-scriptures" className={`lp-nav-link ${pathname.startsWith("/scriptures") ? "active" : ""}`}>
                  Scriptures
                </Link>
              </li>
            </ul>
          </nav>

          <div className="lp-header-actions">
            {!user ? (
              <>
                <Link href="/login" id="nav-signin-btn" className="lp-signin-link">
                  Sign In
                </Link>
                <Link href="/login" id="nav-start-btn" className="v-btn v-btn-dark v-btn-sm">
                  Start Learning
                </Link>
              </>
            ) : (
              <div className="pub-user-wrap" id="nav-user-menu" ref={userRef}>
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
                      <img src={user.photoURL} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      displayName.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span id="nav-user-name">{displayName}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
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
                  <div style={{ height: "1px", background: "var(--v-line)", margin: "0.25rem 0" }} />
                  <button type="button" id="nav-logout-btn" className="pub-dropdown-item danger" onClick={handleLogout}>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            id="nav-toggle"
            className="lp-mobile-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="lp-mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Link href="/" className="lp-brand" onClick={() => setMobileOpen(false)}>
              <span className="lp-brand-mark" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/vaani-logo.png" alt="VaaniAI" />
            </span>
              <span>VaaniAI</span>
            </Link>
            <button type="button" className="lp-mobile-toggle" style={{ display: "inline-flex" }} aria-label="Close navigation menu" onClick={() => setMobileOpen(false)}>
              ×
            </button>
          </div>

          <nav aria-label="Mobile Primary Links">
            <Link href="/" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link href="/alphabet" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Sanskrit Alphabet</Link>
            <Link href="/#speech-studio" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Speech Studio</Link>
            <Link href="/learn" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Study Hub</Link>
            <Link href="/translator" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Translator</Link>
            <Link href="/panchang" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Hindu Calendar</Link>
            <Link href="/scriptures" className="lp-mobile-drawer-link" onClick={() => setMobileOpen(false)}>Scriptures</Link>
          </nav>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "auto" }}>
            {!user ? (
              <>
                <Link href="/login" className="v-btn v-btn-dark" onClick={() => setMobileOpen(false)}>Start Learning Free</Link>
                <Link href="/login" className="v-btn v-btn-line" onClick={() => setMobileOpen(false)}>Sign In</Link>
              </>
            ) : (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.65rem",
                    padding: "0.65rem 0.75rem",
                    borderRadius: "12px",
                    background: "var(--v-beige)",
                    marginBottom: "0.15rem",
                  }}
                >
                  <span
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: "var(--v-terracotta)",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {user.photoURL && /^https?:\/\//i.test(user.photoURL) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.photoURL} alt={displayName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      displayName.charAt(0).toUpperCase()
                    )}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--v-charcoal)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {displayName}
                    </div>
                    {user.email && (
                      <div style={{ fontSize: "0.74rem", color: "var(--v-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {user.email}
                      </div>
                    )}
                  </div>
                </div>
                <Link href="/dashboard" className="v-btn v-btn-dark" onClick={() => setMobileOpen(false)}>Open Studio</Link>
                <button type="button" className="v-btn v-btn-line" onClick={handleLogout}>Sign Out</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
