import type { Metadata } from "next";
import React from "react";
import AdminGuard from "@/components/AdminGuard";
import AdminTabs from "@/components/AdminTabs";
import "@/styles/admin.css";

export const metadata: Metadata = {
  title: "Admin Control Panel | VaaniAI",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <section className="admin-shell" aria-label="Admin Control Panel">
        <div className="admin-header">
          <div>
            <div className="admin-eyebrow">VaaniAI Administration</div>
            <h1 className="ui-display admin-title">Control Panel</h1>
            <p className="ui-subtitle">
              Server-verified platform management. Every action is recorded in the audit log.
            </p>
          </div>
        </div>
        <AdminTabs />
        <div className="admin-body">{children}</div>
      </section>
    </AdminGuard>
  );
}
