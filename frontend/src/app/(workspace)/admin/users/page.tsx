"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminErrorText, useAdminApi } from "@/hooks/useAdminApi";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import type { AdminPageResponse, AdminUserDetail, AdminUserRow } from "@/types/admin";

type StatusFilter = "" | "active" | "suspended";
type RoleFilter = "" | "user" | "admin";

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString();
}

export default function AdminUsersPage() {
  const { get, mutate } = useAdminApi();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [limit] = useState(25);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [actionUser, setActionUser] = useState<AdminUserRow | null>(null);
  const [actionKind, setActionKind] = useState<"role" | "status" | "delete" | null>(null);
  const [newRole, setNewRole] = useState<"user" | "admin">("user");
  const [newSuspended, setNewSuspended] = useState(false);
  const [reason, setReason] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await get<AdminPageResponse<AdminUserRow>>("/users", {
        search,
        role: roleFilter,
        status: statusFilter,
        limit,
        offset,
      });
      setUsers(res.users || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError(adminErrorText(err));
    } finally {
      setLoading(false);
    }
  }, [get, search, roleFilter, statusFilter, limit, offset]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 220);
    return () => clearTimeout(timer);
  }, [load]);

  function openModal(target: AdminUserRow, kind: "role" | "status" | "delete") {
    setActionUser(target);
    setActionKind(kind);
    setNewRole(target.role === "admin" ? "user" : "admin");
    setNewSuspended(!target.is_suspended);
    setReason("");
    setDeleteConfirm("");
  }

  function closeModal() {
    setActionUser(null);
    setActionKind(null);
    setReason("");
    setDeleteConfirm("");
  }

  async function openDetail(uid: string) {
    try {
      setDetail(await get<AdminUserDetail>(`/users/${encodeURIComponent(uid)}`));
    } catch (err) {
      showToast(adminErrorText(err), "error");
    }
  }

  async function submitAction() {
    if (!actionUser || !actionKind) return;
    setBusy(true);
    try {
      const uid = encodeURIComponent(actionUser.uid);
      if (actionKind === "role") {
        await mutate("PATCH", `/users/${uid}/role`, { role: newRole });
        showToast(`Role updated to ${newRole}.`, "success");
      } else if (actionKind === "status") {
        await mutate("PATCH", `/users/${uid}/status`, {
          is_suspended: newSuspended,
          reason: reason.trim(),
        });
        showToast(newSuspended ? "Account suspended." : "Account reinstated.", "success");
      } else if (actionKind === "delete") {
        if (deleteConfirm.trim().toUpperCase() !== "DELETE") {
          showToast("Type DELETE to confirm permanent deletion.", "error");
          return;
        }
        const res = await mutate<{ firebase_auth_deleted: boolean }>(
          "DELETE",
          `/users/${uid}`,
          { confirm: true }
        );
        showToast(
          res.firebase_auth_deleted
            ? "User profile, activity and Firebase Auth account deleted."
            : "User profile and activity deleted.",
          "success"
        );
      }
      closeModal();
      setDetail(null);
      await load();
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="ui-card">
        <div className="admin-card-head">
          <div>
            <div className="admin-card-title">User Directory</div>
            <div className="admin-card-sub">{total} matching account{total === 1 ? "" : "s"}</div>
          </div>
          <div className="admin-toolbar">
            <input
              className="ui-input"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setOffset(0);
              }}
              placeholder="Search name, email, uid"
              aria-label="Search users"
            />
            <select
              className="ui-select"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as RoleFilter);
                setOffset(0);
              }}
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              <option value="admin">Admins</option>
              <option value="user">Users</option>
            </select>
          </div>
        </div>

        <div className="admin-filters">
          {(
            [
              ["", "All"],
              ["active", "Active"],
              ["suspended", "Suspended"],
            ] as [StatusFilter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={`admin-filter-btn ${statusFilter === value ? "active" : ""}`}
              onClick={() => {
                setStatusFilter(value);
                setOffset(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {error && <div className="ui-alert ui-alert-error" style={{ marginBottom: "1rem" }}>{error}</div>}

        {loading ? (
          <div className="admin-empty">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="admin-empty">No users match the current filters.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Provider</th>
                  <th>Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((row) => {
                  const isSelf = row.uid === currentUser?.uid;
                  return (
                    <tr key={row.uid}>
                      <td>
                        <strong>{row.display_name || row.email?.split("@")[0] || row.uid}</strong>
                        <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{row.email || row.uid}</div>
                      </td>
                      <td>
                        <span className={`admin-tag ${row.role === "admin" ? "admin" : ""}`}>{row.role}</span>
                      </td>
                      <td>
                        <span className={`admin-tag ${row.is_suspended ? "suspended" : "active"}`}>
                          {row.is_suspended ? "Suspended" : "Active"}
                        </span>
                      </td>
                      <td>{row.auth_provider || "—"}</td>
                      <td>{formatDate(row.last_login_at)}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => void openDetail(row.uid)}>
                            Inspect
                          </button>
                          <button
                            type="button"
                            className="ui-btn ui-btn-secondary ui-btn-sm"
                            disabled={isSelf}
                            title={isSelf ? "You cannot change your own account" : undefined}
                            onClick={() => openModal(row, "role")}
                          >
                            Role
                          </button>
                          <button
                            type="button"
                            className="ui-btn ui-btn-secondary ui-btn-sm"
                            disabled={isSelf}
                            title={isSelf ? "You cannot change your own account" : undefined}
                            onClick={() => openModal(row, "status")}
                          >
                            Status
                          </button>
                          <button
                            type="button"
                            className="ui-btn ui-btn-danger ui-btn-sm"
                            disabled={isSelf}
                            title={isSelf ? "You cannot delete your own account" : undefined}
                            onClick={() => openModal(row, "delete")}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="admin-pagination">
          <span>
            Showing {users.length ? offset + 1 : 0}–{offset + users.length} of {total}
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

      {actionUser && actionKind && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Manage user"
          onClick={closeModal}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <div className="admin-modal-title">
                  {actionKind === "role"
                    ? "Change User Role"
                    : actionKind === "status"
                      ? "Update Account Status"
                      : "Permanently Delete User"}
                </div>
                <div className="admin-card-sub">{actionUser.email || actionUser.uid}</div>
              </div>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={closeModal}>
                Close
              </button>
            </div>

            {actionKind === "role" && (
              <>
                <label className="ui-label" htmlFor="admin-role-select">New role</label>
                <select
                  id="admin-role-select"
                  className="ui-select"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as "user" | "admin")}
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
              </>
            )}

            {actionKind === "status" && (
              <>
                <label className="ui-label" htmlFor="admin-status-select">Account status</label>
                <select
                  id="admin-status-select"
                  className="ui-select"
                  value={newSuspended ? "suspended" : "active"}
                  onChange={(e) => setNewSuspended(e.target.value === "suspended")}
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
                <div style={{ marginTop: "0.9rem" }}>
                  <label className="ui-label" htmlFor="admin-status-reason">Reason (optional, logged in audit)</label>
                  <input
                    id="admin-status-reason"
                    className="ui-input"
                    value={reason}
                    maxLength={280}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="e.g. Repeated abusive usage"
                  />
                </div>
              </>
            )}

            {actionKind === "delete" && (
              <>
                <div className="ui-alert ui-alert-error" style={{ marginBottom: "1rem" }}>
                  This deletes the user&apos;s Supabase profile, practice attempts, translation history, and their
                  Firebase Auth login. This cannot be undone.
                </div>
                <label className="ui-label" htmlFor="admin-delete-confirm">Type DELETE to confirm</label>
                <input
                  id="admin-delete-confirm"
                  className="ui-input"
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder="DELETE"
                  autoComplete="off"
                />
              </>
            )}

            <div className="admin-form-actions">
              <button type="button" className="ui-btn ui-btn-ghost" onClick={closeModal}>Cancel</button>
              <button
                type="button"
                className={`ui-btn ${actionKind === "delete" ? "ui-btn-danger" : "ui-btn-primary"}`}
                disabled={
                  busy ||
                  (actionKind === "delete" && deleteConfirm.trim().toUpperCase() !== "DELETE")
                }
                onClick={() => void submitAction()}
              >
                {busy ? "Saving..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="User details"
          onClick={() => setDetail(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <div className="admin-modal-title">
                  {detail.profile.display_name || detail.profile.email || detail.profile.uid}
                </div>
                <div className="admin-card-sub">
                  {detail.profile.email} · {detail.profile.role} · UID {detail.profile.uid}
                </div>
              </div>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => setDetail(null)}>
                Close
              </button>
            </div>

            {detail.growth && (
              <div className="admin-detail-grid">
                {Object.entries(detail.growth).map(([key, value]) => (
                  <div className="admin-detail-stat" key={key}>
                    <span>{key.replace(/_/g, " ")}</span>
                    <strong>{String(value)}</strong>
                  </div>
                ))}
              </div>
            )}

            <div className="admin-card-title" style={{ marginBottom: "0.6rem" }}>Recent Attempts</div>
            {detail.attempts.length === 0 ? (
              <div className="admin-empty">No attempts recorded.</div>
            ) : (
              <div className="admin-table-wrap" style={{ marginBottom: "1.1rem" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Score</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.attempts.map((attempt, idx) => (
                      <tr key={String(attempt._id || attempt.id || idx)}>
                        <td>{String(attempt.target_text || attempt.item_id || "—")}</td>
                        <td>{String(attempt.score ?? "—")}</td>
                        <td>{formatDate(String(attempt.created_at || ""))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="admin-card-title" style={{ marginBottom: "0.6rem" }}>Recent Translations</div>
            {detail.translations.length === 0 ? (
              <div className="admin-empty">No translations recorded.</div>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Source</th>
                      <th>Translation</th>
                      <th>Provider</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.translations.map((tr, idx) => (
                      <tr key={String(tr._id || tr.id || idx)}>
                        <td>{String(tr.source_text || "—")}</td>
                        <td>{String(tr.translated_text || tr.sanskrit_text || "—")}</td>
                        <td>{String(tr.provider || "—")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
