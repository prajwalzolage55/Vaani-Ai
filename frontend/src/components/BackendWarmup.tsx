"use client";

import { useEffect } from "react";

const WARMUP_SESSION_KEY = "vaani_warmup_ts";
const WARMUP_INTERVAL_MS = 10 * 60 * 1000;

/**
 * Silently pings Vercel's cached /api/warmup endpoint once per 10 minutes per tab/session
 * on whichever page the visitor lands on first, waking the Render backend in advance.
 */
export default function BackendWarmup() {
  useEffect(() => {
    try {
      const last = Number(sessionStorage.getItem(WARMUP_SESSION_KEY) || "0");
      if (Date.now() - last < WARMUP_INTERVAL_MS) return;
      sessionStorage.setItem(WARMUP_SESSION_KEY, String(Date.now()));
      fetch("/api/warmup", { method: "GET" }).catch(() => {});
    } catch {
      // Ignore storage or network errors silently
    }
  }, []);

  return null;
}
