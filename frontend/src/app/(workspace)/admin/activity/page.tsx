"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminErrorText, useAdminApi } from "@/hooks/useAdminApi";
import type { AdminPageResponse } from "@/types/admin";

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export default function AdminActivityPage() {
  const { get } = useAdminApi();
  const [tab, setTab] = useState<"attempts" | "translations">("attempts");
  const [userId, setUserId] = useState("");
  const [provider, setProvider] = useState("");
  const [limit] = useState(25);
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (tab === "attempts") {
        const res = await get<AdminPageResponse<Record<string, unknown>>>("/attempts", {
          user_id: userId,
          limit,
          offset,
        });
        setRows(res.attempts || []);
        setTotal(res.total || 0);
      } else {
        const res = await get<AdminPageResponse<Record<string, unknown>>>("/translations", {
          user_id: userId,
          provider,
          limit,
          offset,
        });
        setRows(res.translations || []);
        setTotal(res.total || 0);
      }
    } catch (err) {
      setError(adminErrorText(err));
    } finally {
      setLoading(false);
    }
  }, [get, tab, userId, provider, limit, offset]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 220);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <>
      <div className="admin-filters">
        <button
          type="button"
          className={`admin-filter-btn ${tab === "attempts" ? "active" : ""}`}
          onClick={() => {
            setTab("attempts");
            setOffset(0);
          }}
        >
          Practice Attempts
        </button>
        <button
          type="button"
          className={`admin-filter-btn ${tab === "translations" ? "active" : ""}`}
          onClick={() => {
            setTab("translations");
            setOffset(0);
          }}
        >
          Translations
        </button>
      </div>

      <div className="ui-card">
        <div className="admin-card-head">
          <div>
            <div className="admin-card-title">{tab === "attempts" ? "Recent Attempts" : "Recent Translations"}</div>
            <div className="admin-card-sub">{total} matching records</div>
          </div>
          <div className="admin-toolbar">
            <input
              className="ui-input"
              type="search"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                setOffset(0);
              }}
              placeholder="Filter by user ID"
              aria-label="Filter by user ID"
            />
            {tab === "translations" && (
              <input
                className="ui-input"
                type="search"
                value={provider}
                onChange={(e) => {
                  setProvider(e.target.value);
                  setOffset(0);
                }}
                placeholder="Filter by provider"
                aria-label="Filter by provider"
              />
            )}
          </div>
        </div>

        {error && <div className="ui-alert ui-alert-error" style={{ marginBottom: "1rem" }}>{error}</div>}

        {loading ? (
          <div className="admin-empty">Loading activity...</div>
        ) : rows.length === 0 ? (
          <div className="admin-empty">No matching activity found.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                {tab === "attempts" ? (
                  <tr>
                    <th>Created</th>
                    <th>User</th>
                    <th>Item</th>
                    <th>Recognized</th>
                    <th>Score</th>
                  </tr>
                ) : (
                  <tr>
                    <th>Created</th>
                    <th>User</th>
                    <th>Source</th>
                    <th>Translation</th>
                    <th>Provider</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={String(row._id || row.id || idx)}>
                    <td>{formatDate(String(row.created_at || ""))}</td>
                    <td>{String(row.user_id || "—")}</td>
                    {tab === "attempts" ? (
                      <>
                        <td>{String(row.target_text || row.item_id || "—")}</td>
                        <td>{String(row.recognized_text || "—")}</td>
                        <td><strong>{String(row.score ?? "—")}</strong></td>
                      </>
                    ) : (
                      <>
                        <td>{String(row.source_text || "—")}</td>
                        <td>{String(row.translated_text || row.sanskrit_text || "—")}</td>
                        <td>
                          <span className="admin-tag">{String(row.provider || "—")}</span>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-pagination">
          <span>
            Showing {rows.length ? offset + 1 : 0}–{offset + rows.length} of {total}
          </span>
          <div className="admin-row-actions">
            <button
              type="button"
              className="ui-btn ui-btn-ghost ui-btn-sm"
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - limit))}
            >
              Previous
            </button>
            <button
              type="button"
              className="ui-btn ui-btn-ghost ui-btn-sm"
              disabled={offset + limit >= total}
              onClick={() => setOffset(offset + limit)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
