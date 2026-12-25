"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminErrorText, useAdminApi } from "@/hooks/useAdminApi";
import type { AdminAuditLog, AdminPageResponse } from "@/types/admin";

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export default function AdminAuditPage() {
  const { get } = useAdminApi();
  const [actorUid, setActorUid] = useState("");
  const [action, setAction] = useState("");
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await get<AdminPageResponse<AdminAuditLog>>("/audit-logs", {
        actor_uid: actorUid,
        action,
        limit,
        offset,
      });
      setLogs(res.logs || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError(adminErrorText(err));
    } finally {
      setLoading(false);
    }
  }, [get, actorUid, action, limit, offset]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 220);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <div className="ui-card">
      <div className="admin-card-head">
        <div>
          <div className="admin-card-title">Security Audit Log</div>
          <div className="admin-card-sub">
            {total} immutable event{total === 1 ? "" : "s"} · append-only storage
          </div>
        </div>
        <div className="admin-toolbar">
          <input
            className="ui-input"
            type="search"
            value={actorUid}
            onChange={(e) => {
              setActorUid(e.target.value);
              setOffset(0);
            }}
            placeholder="Filter by actor UID"
            aria-label="Filter by actor UID"
          />
          <input
            className="ui-input"
            type="search"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setOffset(0);
            }}
            placeholder="Filter by action"
            aria-label="Filter by action"
          />
        </div>
      </div>

      {error && <div className="ui-alert ui-alert-error" style={{ marginBottom: "1rem" }}>{error}</div>}

      {loading ? (
        <div className="admin-empty">Loading audit log...</div>
      ) : logs.length === 0 ? (
        <div className="admin-empty">No audit events match the current filters.</div>
      ) : (
        <div className="admin-timeline">
          {logs.map((log) => (
            <div className="admin-log-row" key={log.id}>
              <div className="admin-log-top">
                <span className="admin-log-action">{log.action}</span>
                <span className="admin-log-meta">{formatDate(log.created_at)}</span>
              </div>
              <div className="admin-log-meta">
                Actor: <strong>{log.actor_email || log.actor_uid}</strong> · Target:{" "}
                <span className="admin-tag">{log.target_type}</span>{" "}
                {log.target_id ? <code>{log.target_id}</code> : null}
              </div>
              {log.metadata && Object.keys(log.metadata).length > 0 && (
                <pre className="admin-json">{JSON.stringify(log.metadata, null, 2)}</pre>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="admin-pagination">
        <span>
          Showing {logs.length ? offset + 1 : 0}–{offset + logs.length} of {total}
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
  );
}
