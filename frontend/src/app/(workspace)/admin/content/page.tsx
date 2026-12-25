"use client";

import React, { useCallback, useEffect, useState } from "react";
import { adminErrorText, useAdminApi } from "@/hooks/useAdminApi";
import { useToast } from "@/context/ToastContext";
import type { AdminPageResponse, AdminPracticeItem, AdminSound } from "@/types/admin";

interface ItemForm {
  _id: string;
  text: string;
  transliteration: string;
  meaning: string;
  type: string;
  language: "sanskrit" | "hindi";
  level: "beginner" | "intermediate";
  focus_sounds: string;
  sthana_primary: string;
  audio_url: string;
}

const EMPTY_ITEM: ItemForm = {
  _id: "",
  text: "",
  transliteration: "",
  meaning: "",
  type: "letter",
  language: "sanskrit",
  level: "beginner",
  focus_sounds: "",
  sthana_primary: "",
  audio_url: "",
};

export default function AdminContentPage() {
  const { get, mutate } = useAdminApi();
  const { showToast } = useToast();

  const [tab, setTab] = useState<"items" | "sounds">("items");
  const [items, setItems] = useState<AdminPracticeItem[]>([]);
  const [itemsTotal, setItemsTotal] = useState(0);
  const [sounds, setSounds] = useState<AdminSound[]>([]);
  const [limit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [itemForm, setItemForm] = useState<ItemForm>(EMPTY_ITEM);
  const [editingItem, setEditingItem] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminPracticeItem | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [editingSound, setEditingSound] = useState<AdminSound | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [itemsRes, soundsRes] = await Promise.all([
        get<AdminPageResponse<AdminPracticeItem>>("/items", { limit, offset }),
        get<{ sounds: AdminSound[] }>("/sounds"),
      ]);
      setItems(itemsRes.items || []);
      setItemsTotal(itemsRes.total || 0);
      setSounds(soundsRes.sounds || []);
    } catch (err) {
      setError(adminErrorText(err));
    } finally {
      setLoading(false);
    }
  }, [get, limit, offset]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  function openCreateItem() {
    setItemForm(EMPTY_ITEM);
    setEditingItem(false);
    setShowItemModal(true);
  }

  function openEditItem(item: AdminPracticeItem) {
    setItemForm({
      _id: item._id,
      text: item.text || "",
      transliteration: item.transliteration || "",
      meaning: item.meaning || "",
      type: item.type || "letter",
      language: item.language || "sanskrit",
      level: item.level || "beginner",
      focus_sounds: (item.focus_sounds || []).join(", "),
      sthana_primary: item.sthana_primary || "",
      audio_url: item.audio_url || "",
    });
    setEditingItem(true);
    setShowItemModal(true);
  }

  async function saveItem() {
    setBusy(true);
    try {
      const payload = {
        _id: itemForm._id.trim(),
        text: itemForm.text,
        transliteration: itemForm.transliteration,
        meaning: itemForm.meaning,
        type: itemForm.type,
        language: itemForm.language,
        level: itemForm.level,
        focus_sounds: itemForm.focus_sounds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sthana_primary: itemForm.sthana_primary,
        audio_url: itemForm.audio_url,
      };
      if (editingItem) {
        await mutate("PUT", `/items/${encodeURIComponent(itemForm._id.trim())}`, payload);
        showToast("Practice item updated.", "success");
      } else {
        await mutate("POST", "/items", payload);
        showToast("Practice item created.", "success");
      }
      setShowItemModal(false);
      await load();
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem() {
    if (!deleteTarget) return;
    if (deleteConfirm.trim().toUpperCase() !== "DELETE") {
      showToast("Type DELETE to confirm item removal.", "error");
      return;
    }
    setBusy(true);
    try {
      await mutate("DELETE", `/items/${encodeURIComponent(deleteTarget._id)}`, { confirm: true });
      showToast("Practice item deleted.", "success");
      setDeleteTarget(null);
      setDeleteConfirm("");
      await load();
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveSound() {
    if (!editingSound) return;
    setBusy(true);
    try {
      await mutate("PUT", `/sounds/${encodeURIComponent(editingSound.symbol)}`, {
        roman: editingSound.roman,
        type: editingSound.type,
        varga: editingSound.varga,
        sthana: editingSound.sthana,
        sthana_name: editingSound.sthana_name,
        sthana_desc: editingSound.sthana_desc,
        sutra: editingSound.sutra,
        ghosha: editingSound.ghosha,
        mahaprana: editingSound.mahaprana,
        anatomical_tip: editingSound.anatomical_tip,
      });
      showToast(`Sound ${editingSound.symbol} updated and cache invalidated.`, "success");
      setEditingSound(null);
      await load();
    } catch (err) {
      showToast(adminErrorText(err), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-filters">
        <button
          type="button"
          className={`admin-filter-btn ${tab === "items" ? "active" : ""}`}
          onClick={() => setTab("items")}
        >
          Practice Items ({itemsTotal})
        </button>
        <button
          type="button"
          className={`admin-filter-btn ${tab === "sounds" ? "active" : ""}`}
          onClick={() => setTab("sounds")}
        >
          Phonetic Sounds ({sounds.length})
        </button>
      </div>

      {error && <div className="ui-alert ui-alert-error">{error}</div>}
      {loading ? <div className="ui-card admin-empty">Loading content...</div> : null}

      {!loading && tab === "items" && (
        <div className="ui-card">
          <div className="admin-card-head">
            <div>
              <div className="admin-card-title">Practice Items</div>
              <div className="admin-card-sub">Create, edit, or remove practice prompts without redeploying</div>
            </div>
            <button type="button" className="ui-btn ui-btn-primary ui-btn-sm" onClick={openCreateItem}>
              New Item
            </button>
          </div>

          {items.length === 0 ? (
            <div className="admin-empty">No practice items found.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Text</th>
                    <th>Meaning</th>
                    <th>Level</th>
                    <th>Language</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td><strong>{item._id}</strong></td>
                      <td>{item.text}</td>
                      <td>{item.meaning || "—"}</td>
                      <td><span className="admin-tag">{item.level || "beginner"}</span></td>
                      <td>{item.language || "sanskrit"}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="ui-btn ui-btn-secondary ui-btn-sm" onClick={() => openEditItem(item)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="ui-btn ui-btn-danger ui-btn-sm"
                            onClick={() => {
                              setDeleteTarget(item);
                              setDeleteConfirm("");
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="admin-pagination">
            <span>Showing {items.length ? offset + 1 : 0}–{offset + items.length} of {itemsTotal}</span>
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
                disabled={offset + limit >= itemsTotal}
                onClick={() => setOffset(offset + limit)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {!loading && tab === "sounds" && (
        <div className="ui-card">
          <div className="admin-card-head">
            <div>
              <div className="admin-card-title">Phonetic Sounds</div>
              <div className="admin-card-sub">Edit articulation metadata, sutras, and anatomical tips</div>
            </div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Roman</th>
                  <th>Sthana</th>
                  <th>Varga</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sounds.map((sound) => (
                  <tr key={sound.symbol}>
                    <td className="deva-text" style={{ fontSize: "1.15rem" }}><strong>{sound.symbol}</strong></td>
                    <td>{sound.roman || "—"}</td>
                    <td>{sound.sthana || "—"}</td>
                    <td>{sound.varga || "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="ui-btn ui-btn-secondary ui-btn-sm"
                        onClick={() => setEditingSound({ ...sound })}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showItemModal && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Practice item editor"
          onClick={() => setShowItemModal(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div className="admin-modal-title">{editingItem ? "Edit Practice Item" : "New Practice Item"}</div>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => setShowItemModal(false)}>
                Close
              </button>
            </div>
            <div className="admin-form-grid">
              <div>
                <label className="ui-label" htmlFor="item-id">Unique ID</label>
                <input
                  id="item-id"
                  className="ui-input"
                  value={itemForm._id}
                  disabled={editingItem}
                  onChange={(e) => setItemForm({ ...itemForm, _id: e.target.value })}
                  placeholder="pair_ka_ga"
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="item-text">Text</label>
                <input
                  id="item-text"
                  className="ui-input"
                  value={itemForm.text}
                  onChange={(e) => setItemForm({ ...itemForm, text: e.target.value })}
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="item-translit">Transliteration</label>
                <input
                  id="item-translit"
                  className="ui-input"
                  value={itemForm.transliteration}
                  onChange={(e) => setItemForm({ ...itemForm, transliteration: e.target.value })}
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="item-type">Type</label>
                <input
                  id="item-type"
                  className="ui-input"
                  value={itemForm.type}
                  onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="item-level">Level</label>
                <select
                  id="item-level"
                  className="ui-select"
                  value={itemForm.level}
                  onChange={(e) => setItemForm({ ...itemForm, level: e.target.value as ItemForm["level"] })}
                >
                  <option value="beginner">beginner</option>
                  <option value="intermediate">intermediate</option>
                </select>
              </div>
              <div>
                <label className="ui-label" htmlFor="item-language">Language</label>
                <select
                  id="item-language"
                  className="ui-select"
                  value={itemForm.language}
                  onChange={(e) => setItemForm({ ...itemForm, language: e.target.value as ItemForm["language"] })}
                >
                  <option value="sanskrit">sanskrit</option>
                  <option value="hindi">hindi</option>
                </select>
              </div>
              <div>
                <label className="ui-label" htmlFor="item-focus">Focus Sounds (comma-separated)</label>
                <input
                  id="item-focus"
                  className="ui-input"
                  value={itemForm.focus_sounds}
                  onChange={(e) => setItemForm({ ...itemForm, focus_sounds: e.target.value })}
                />
              </div>
              <div>
                <label className="ui-label" htmlFor="item-sthana">Primary Sthana</label>
                <input
                  id="item-sthana"
                  className="ui-input"
                  value={itemForm.sthana_primary}
                  onChange={(e) => setItemForm({ ...itemForm, sthana_primary: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="ui-label" htmlFor="item-meaning">Meaning</label>
                <textarea
                  id="item-meaning"
                  className="ui-textarea"
                  rows={2}
                  value={itemForm.meaning}
                  onChange={(e) => setItemForm({ ...itemForm, meaning: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="ui-label" htmlFor="item-audio">Audio URL</label>
                <input
                  id="item-audio"
                  className="ui-input"
                  value={itemForm.audio_url}
                  onChange={(e) => setItemForm({ ...itemForm, audio_url: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-form-actions">
              <button type="button" className="ui-btn ui-btn-ghost" onClick={() => setShowItemModal(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="ui-btn ui-btn-primary"
                disabled={busy || (!editingItem && !itemForm._id.trim())}
                onClick={() => void saveItem()}
              >
                {busy ? "Saving..." : "Save Item"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Delete practice item"
          onClick={() => setDeleteTarget(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div className="admin-modal-title">Delete {deleteTarget._id}?</div>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => setDeleteTarget(null)}>
                Close
              </button>
            </div>
            <p className="ui-subtitle">This practice item will be permanently removed. Type DELETE to confirm.</p>
            <div style={{ marginTop: "1rem" }}>
              <input
                className="ui-input"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="DELETE"
                aria-label="Confirmation text"
                autoComplete="off"
              />
            </div>
            <div className="admin-form-actions">
              <button type="button" className="ui-btn ui-btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button
                type="button"
                className="ui-btn ui-btn-danger"
                disabled={busy || deleteConfirm.trim().toUpperCase() !== "DELETE"}
                onClick={() => void deleteItem()}
              >
                {busy ? "Deleting..." : "Delete Item"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingSound && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Edit phonetic sound"
          onClick={() => setEditingSound(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <div className="admin-modal-title">Edit Sound {editingSound.symbol}</div>
                <div className="admin-card-sub">Saving invalidates the backend sound cache</div>
              </div>
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => setEditingSound(null)}>
                Close
              </button>
            </div>
            <div className="admin-form-grid">
              {(
                [
                  ["roman", "Roman"],
                  ["type", "Type"],
                  ["varga", "Varga"],
                  ["sthana", "Sthana"],
                  ["sthana_name", "Sthana Name"],
                  ["sutra", "Sutra"],
                ] as [keyof AdminSound, string][]
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="ui-label" htmlFor={`sound-${key}`}>{label}</label>
                  <input
                    id={`sound-${key}`}
                    className="ui-input"
                    value={String(editingSound[key] ?? "")}
                    onChange={(e) => setEditingSound({ ...editingSound, [key]: e.target.value })}
                  />
                </div>
              ))}
              <div>
                <label className="ui-label" htmlFor="sound-ghosha">Ghosha</label>
                <select
                  id="sound-ghosha"
                  className="ui-select"
                  value={editingSound.ghosha ? "true" : "false"}
                  onChange={(e) => setEditingSound({ ...editingSound, ghosha: e.target.value === "true" })}
                >
                  <option value="false">false</option>
                  <option value="true">true</option>
                </select>
              </div>
              <div>
                <label className="ui-label" htmlFor="sound-mahaprana">Mahaprana</label>
                <select
                  id="sound-mahaprana"
                  className="ui-select"
                  value={editingSound.mahaprana ? "true" : "false"}
                  onChange={(e) => setEditingSound({ ...editingSound, mahaprana: e.target.value === "true" })}
                >
                  <option value="false">false</option>
                  <option value="true">true</option>
                </select>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="ui-label" htmlFor="sound-sthana-desc">Sthana Description</label>
                <textarea
                  id="sound-sthana-desc"
                  className="ui-textarea"
                  rows={2}
                  value={editingSound.sthana_desc || ""}
                  onChange={(e) => setEditingSound({ ...editingSound, sthana_desc: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="ui-label" htmlFor="sound-tip">Anatomical Tip</label>
                <textarea
                  id="sound-tip"
                  className="ui-textarea"
                  rows={2}
                  value={editingSound.anatomical_tip || ""}
                  onChange={(e) => setEditingSound({ ...editingSound, anatomical_tip: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-form-actions">
              <button type="button" className="ui-btn ui-btn-ghost" onClick={() => setEditingSound(null)}>
                Cancel
              </button>
              <button type="button" className="ui-btn ui-btn-primary" disabled={busy} onClick={() => void saveSound()}>
                {busy ? "Saving..." : "Save Sound"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
