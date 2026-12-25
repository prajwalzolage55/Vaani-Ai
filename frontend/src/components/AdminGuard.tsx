"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAdminProfile } from "@/context/AdminProfileContext";
import { useToast } from "@/context/ToastContext";

/**
 * Client-side UX gate only. Every /api/admin/* route independently enforces
 * Firebase token + verified email + live Supabase role check on the server.
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { role, isSuspended, loaded } = useAdminProfile();
  const router = useRouter();
  const { showToast } = useToast();
  const notified = useRef(false);

  const allowed = loaded && role === "admin" && !isSuspended;

  useEffect(() => {
    if (!loaded || allowed || notified.current) return;
    notified.current = true;
    showToast("Administrator access is required to open this page.", "info");
    router.replace("/dashboard");
  }, [loaded, allowed, router, showToast]);

  if (!allowed) {
    return (
      <div
        style={{
          minHeight: "50vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
        }}
      >
        <div className="ui-card" style={{ textAlign: "center", padding: "2rem 2.5rem" }}>
          <div className="spinner" />
          <div style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
            Verifying administrator access...
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
