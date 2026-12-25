"""Security and CRUD regression tests for the VaaniAI Admin Control Panel."""

import uuid
from collections import OrderedDict

import pytest
from fastapi.testclient import TestClient

import main as vaani_main
from config import Config
from routers import admin as admin_router_module
from services import auth_service
from services.rate_limiter import limiter

BASE_NOW = "2026-12-25T10:00:00Z"

FAKE_USERS = {
    "tok_admin": {
        "uid": "uid_admin",
        "email": "admin@example.com",
        "email_verified": True,
        "name": "Admin",
        "picture": "",
        "provider": "password",
    },
    "tok_admin2": {
        "uid": "uid_admin2",
        "email": "admin2@example.com",
        "email_verified": True,
        "name": "Admin Two",
        "picture": "",
        "provider": "password",
    },
    "tok_user": {
        "uid": "uid_user",
        "email": "user@example.com",
        "email_verified": True,
        "name": "Learner",
        "picture": "",
        "provider": "password",
    },
    "tok_unverified_admin": {
        "uid": "uid_unverified_admin",
        "email": "unverified@example.com",
        "email_verified": False,
        "name": "Unverified Admin",
        "picture": "",
        "provider": "password",
    },
    "tok_suspended": {
        "uid": "uid_suspended",
        "email": "suspended@example.com",
        "email_verified": True,
        "name": "Suspended",
        "picture": "",
        "provider": "password",
    },
}


def auth_headers(token: str = "tok_admin"):
    return {"Authorization": f"Bearer {token}"}


class FakeResponse:
    def __init__(self, status_code=200, body=None, headers=None):
        self.status_code = status_code
        self.text = ""
        self.headers = headers or {}
        self._body = body if body is not None else []

    @property
    def ok(self):
        return 200 <= self.status_code < 400

    def raise_for_status(self):
        if self.status_code >= 400:
            raise RuntimeError(f"HTTP {self.status_code}")

    def json(self):
        return self._body


_PRIMARY_KEYS = {
    "users": "uid",
    "sounds": "symbol",
    "practice_items": "id",
    "translation_cache": "cache_key",
    "rate_limits": "bucket_id",
    "app_settings": "key",
}
_UUID_TABLES = {"attempts", "translations", "admin_audit_logs"}


def _matches(row: dict, key: str, expr: str) -> bool:
    if expr.startswith("eq."):
        return str(row.get(key, "")) == expr[3:]
    if expr.startswith("gte."):
        return str(row.get(key, "")) >= expr[4:]
    if expr.startswith("lt."):
        return str(row.get(key, "")) < expr[3:]
    if expr == "not.is.null":
        return row.get(key) is not None
    if key == "or":
        for part in expr.strip("()").split(","):
            if ".ilike." in part:
                field, pattern = part.split(".ilike.", 1)
                needle = pattern.strip("*").lower()
                if needle in str(row.get(field, "")).lower():
                    return True
        return False
    return True


class FakeSupabaseClient:
    """Minimal in-memory PostgREST emulator for admin tests."""

    def __init__(self, tables):
        self.tables = {name: [dict(r) for r in rows] for name, rows in tables.items()}
        self.rpc_calls = []
        self.rate_counts = {}

    def _filter(self, rows, params):
        result = list(rows)
        for key, expr in (params or {}).items():
            if key in ("select", "order", "limit", "offset"):
                continue
            result = [r for r in result if _matches(r, key, str(expr))]
        return result

    def request(self, method, table, *, params=None, json_body=None, extra_headers=None, timeout=4):
        params = params or {}
        prefer = str((extra_headers or {}).get("Prefer", ""))
        rows = self.tables.setdefault(table, [])

        if method == "HEAD":
            filtered = self._filter(rows, params)
            return FakeResponse(200, [], {"Content-Range": f"0-0/{len(filtered)}"})

        if method == "GET":
            filtered = self._filter(rows, params)
            order = params.get("order", "")
            if order.endswith(".desc"):
                field = order[:-5]
                filtered = sorted(filtered, key=lambda r: str(r.get(field, "")), reverse=True)
            elif order.endswith(".asc"):
                field = order[:-4]
                filtered = sorted(filtered, key=lambda r: str(r.get(field, "")))
            offset = int(params.get("offset", 0))
            limit = int(params.get("limit", len(filtered)))
            return FakeResponse(200, [dict(r) for r in filtered[offset: offset + limit]])

        if method == "POST":
            incoming = [dict(r) for r in (json_body or [])]
            pk = _PRIMARY_KEYS.get(table)
            for item in incoming:
                if table in _UUID_TABLES and not item.get("id"):
                    item["id"] = str(uuid.uuid4())
                if pk and "resolution=merge-duplicates" in prefer:
                    existing = next((r for r in rows if str(r.get(pk)) == str(item.get(pk))), None)
                    if existing:
                        existing.update(item)
                    else:
                        rows.append(item)
                else:
                    if pk and any(str(r.get(pk)) == str(item.get(pk)) for r in rows):
                        return FakeResponse(409, {"message": "duplicate key"})
                    rows.append(item)
            body = incoming if "return=representation" in prefer else []
            return FakeResponse(201, body)

        if method == "PATCH":
            matched = self._filter(rows, params)
            for row in matched:
                row.update(json_body or {})
            body = [dict(r) for r in matched] if "return=representation" in prefer else []
            return FakeResponse(200, body)

        if method == "DELETE":
            matched = self._filter(rows, params)
            matched_ids = {id(r) for r in matched}
            self.tables[table] = [r for r in rows if id(r) not in matched_ids]
            return FakeResponse(200, [dict(r) for r in matched])

        return FakeResponse(405, [])

    def rpc(self, fn_name, payload):
        self.rpc_calls.append((fn_name, payload))
        bid = payload["p_bucket_id"]
        self.rate_counts[bid] = self.rate_counts.get(bid, 0) + 1
        return FakeResponse(200, self.rate_counts[bid])


@pytest.fixture
def admin_env(monkeypatch):
    limiter.reset()
    db = vaani_main.db_service

    fake = FakeSupabaseClient({
        "users": [
            {"uid": "uid_admin", "email": "admin@example.com", "display_name": "Admin", "role": "admin",
             "is_suspended": False, "last_login_at": BASE_NOW, "created_at": BASE_NOW},
            {"uid": "uid_admin2", "email": "admin2@example.com", "display_name": "Admin Two", "role": "admin",
             "is_suspended": False, "last_login_at": BASE_NOW, "created_at": BASE_NOW},
            {"uid": "uid_user", "email": "user@example.com", "display_name": "Learner", "role": "user",
             "is_suspended": False, "last_login_at": BASE_NOW, "created_at": BASE_NOW},
            {"uid": "uid_unverified_admin", "email": "unverified@example.com", "display_name": "Unverified",
             "role": "admin", "is_suspended": False, "last_login_at": BASE_NOW, "created_at": BASE_NOW},
            {"uid": "uid_suspended", "email": "suspended@example.com", "display_name": "Suspended", "role": "user",
             "is_suspended": True, "last_login_at": BASE_NOW, "created_at": BASE_NOW},
        ],
        "attempts": [
            {"id": "att_1", "user_id": "uid_user", "item_id": "pair_ta_ta", "score": 88,
             "errors": [], "created_at": BASE_NOW},
        ],
        "translations": [
            {"id": "tr_1", "user_id": "uid_user", "source_text": "Hello", "translated_text": "नमस्ते",
             "provider": "groq", "created_at": BASE_NOW},
        ],
        "practice_items": [
            {"id": "pair_ta_ta", "level": "beginner", "language": "sanskrit",
             "data": {"_id": "pair_ta_ta", "text": "त vs ट", "level": "beginner", "language": "sanskrit"}},
        ],
        "sounds": [
            {"symbol": "क", "data": {"symbol": "क", "roman": "ka", "varga": "ka-varga"}},
        ],
        "translation_cache": [{"cache_key": "k1", "result": {"a": 1}}],
        "rate_limits": [{"bucket_id": "old:1", "count": 1, "expires_at": "2020-01-01T00:00:00Z"}],
        "app_settings": [],
        "admin_audit_logs": [],
    })

    monkeypatch.setattr(db, "use_supabase", True)
    monkeypatch.setattr(db, "client", fake)
    monkeypatch.setattr(db, "_users", {})
    monkeypatch.setattr(db, "_attempts", [])
    monkeypatch.setattr(db, "_translations", [])
    monkeypatch.setattr(db, "_translation_cache", OrderedDict())
    monkeypatch.setattr(db, "_sounds_cache", {})

    def fake_verify(token):
        if token in FAKE_USERS:
            return FAKE_USERS[token]
        raise ValueError("Invalid token")

    monkeypatch.setattr(auth_service, "verify_firebase_id_token", fake_verify)

    fb_deleted = []

    def fake_delete_fb(uid):
        fb_deleted.append(uid)
        return True

    monkeypatch.setattr(admin_router_module, "delete_firebase_user", fake_delete_fb)
    monkeypatch.setattr(admin_router_module, "is_firebase_admin_configured", lambda: True)

    with TestClient(vaani_main.app) as client:
        yield client, fake, db, fb_deleted


_PROTECTED_CALLS = [
    ("GET", "/api/admin/overview", None),
    ("GET", "/api/admin/users", None),
    ("GET", "/api/admin/users/uid_user", None),
    ("PATCH", "/api/admin/users/uid_user/role", {"role": "user"}),
    ("PATCH", "/api/admin/users/uid_user/status", {"is_suspended": True}),
    ("DELETE", "/api/admin/users/uid_user", {"confirm": True}),
    ("GET", "/api/admin/items", None),
    ("POST", "/api/admin/items", {"_id": "new_item", "text": "अ"}),
    ("PUT", "/api/admin/items/pair_ta_ta", {"text": "अ"}),
    ("DELETE", "/api/admin/items/pair_ta_ta", {"confirm": True}),
    ("GET", "/api/admin/sounds", None),
    ("PUT", "/api/admin/sounds/क", {"anatomical_tip": "Test"}),
    ("GET", "/api/admin/attempts", None),
    ("GET", "/api/admin/translations", None),
    ("POST", "/api/admin/cache/clear", {"confirm": True}),
    ("POST", "/api/admin/rate-limits/clear-expired", None),
    ("GET", "/api/admin/settings", None),
    ("PUT", "/api/admin/settings/maintenance_mode", {"value": {"enabled": True}}),
    ("GET", "/api/admin/audit-logs", None),
]


def _call(client, method, path, body=None, headers=None):
    kwargs = {"headers": headers or auth_headers()}
    if body is not None:
        kwargs["json"] = body
    return client.request(method, path, **kwargs)


def test_unauthenticated_admin_routes_return_401(admin_env):
    client, _, _, _ = admin_env
    for method, path, body in _PROTECTED_CALLS:
        kwargs = {}
        if body is not None:
            kwargs["json"] = body
        resp = client.request(method, path, **kwargs)
        assert resp.status_code == 401, f"{method} {path} -> {resp.status_code}"


def test_regular_user_blocked_from_every_admin_route(admin_env):
    client, _, _, _ = admin_env
    for method, path, body in _PROTECTED_CALLS:
        resp = _call(client, method, path, body, auth_headers("tok_user"))
        assert resp.status_code == 403, f"{method} {path} -> {resp.status_code}"
        assert resp.json()["code"] == "ADMIN_REQUIRED"


def test_unverified_admin_blocked_403(admin_env):
    client, _, _, _ = admin_env
    resp = _call(client, "GET", "/api/admin/overview", headers=auth_headers("tok_unverified_admin"))
    assert resp.status_code == 403
    assert resp.json()["code"] == "EMAIL_NOT_VERIFIED"


def test_admin_fails_closed_when_supabase_offline(admin_env):
    client, _, db, _ = admin_env
    db.use_supabase = False
    db.client = None
    resp = _call(client, "GET", "/api/admin/overview")
    assert resp.status_code == 503
    assert resp.json()["code"] == "ADMIN_DB_UNAVAILABLE"


def test_profile_privilege_escalation_ignored(admin_env):
    client, fake, _, _ = admin_env
    resp = _call(
        client, "PUT", "/api/profile",
        {"role": "admin", "is_suspended": False, "display_name": "Safe Name"},
        auth_headers("tok_user"),
    )
    assert resp.status_code == 200
    assert resp.json()["profile"]["role"] == "user"
    assert resp.json()["profile"]["is_suspended"] is False
    assert resp.json()["profile"]["display_name"] == "Safe Name"
    assert next(u for u in fake.tables["users"] if u["uid"] == "uid_user")["role"] == "user"


def test_admin_self_modification_blocked(admin_env):
    client, _, _, _ = admin_env
    r1 = _call(client, "PATCH", "/api/admin/users/uid_admin/role", {"role": "user"})
    assert r1.status_code == 400 and r1.json()["code"] == "SELF_MODIFICATION_BLOCKED"
    r2 = _call(client, "PATCH", "/api/admin/users/uid_admin/status", {"is_suspended": True})
    assert r2.status_code == 400 and r2.json()["code"] == "SELF_MODIFICATION_BLOCKED"
    r3 = _call(client, "DELETE", "/api/admin/users/uid_admin", {"confirm": True})
    assert r3.status_code == 400 and r3.json()["code"] == "SELF_DELETION_BLOCKED"


def test_last_admin_protection(admin_env, monkeypatch):
    client, _, db, _ = admin_env
    # Simulate a racing/stale count showing only one admin remains.
    monkeypatch.setattr(db, "admin_count_admins", lambda: 1)
    headers = auth_headers("tok_admin2")
    for method, path, body in [
        ("PATCH", "/api/admin/users/uid_admin/role", {"role": "user"}),
        ("PATCH", "/api/admin/users/uid_admin/status", {"is_suspended": True}),
        ("DELETE", "/api/admin/users/uid_admin", {"confirm": True}),
    ]:
        resp = _call(client, method, path, body, headers)
        assert resp.status_code == 400, f"{method} {path} -> {resp.status_code}"
        assert resp.json()["code"] == "LAST_ADMIN_PROTECTED"


def test_suspended_user_blocked_on_protected_routes(admin_env):
    client, _, _, _ = admin_env
    for method, path in [
        ("GET", "/api/profile"),
        ("GET", "/api/progress"),
        ("POST", "/api/translate", ),
        ("POST", "/api/analyze"),
    ]:
        kwargs = {"headers": auth_headers("tok_suspended")}
        if path == "/api/translate":
            kwargs["json"] = {"text": "Hello"}
        resp = client.request(method, path, **kwargs)
        assert resp.status_code == 403, f"{method} {path} -> {resp.status_code}"
        assert resp.json()["code"] == "ACCOUNT_SUSPENDED"


def test_overview_never_leaks_secrets(admin_env, monkeypatch):
    client, _, _, _ = admin_env
    sentinel = "SUPER_SECRET_SENTINEL_VALUE_12345"
    monkeypatch.setattr(Config, "GEMINI_API_KEY", sentinel)
    monkeypatch.setattr(Config, "GROQ_API_KEY", sentinel)
    monkeypatch.setattr(Config, "OPENROUTER_API_KEY", sentinel)
    monkeypatch.setattr(Config, "SUPABASE_SECRET_KEY", sentinel)

    resp = _call(client, "GET", "/api/admin/overview")
    assert resp.status_code == 200
    assert sentinel not in resp.text
    assert resp.json()["health"] == {
        "supabase_connected": True,
        "gemini_configured": True,
        "groq_configured": True,
        "openrouter_configured": True,
        "firebase_admin_configured": True,
    }
    assert resp.headers.get("Cache-Control") == "no-store"
    assert resp.json()["stats"]["total_users"] == 5
    assert resp.json()["stats"]["average_score"] == 88


def test_mutating_actions_write_audit_logs(admin_env):
    client, fake, _, _ = admin_env
    mutations = [
        ("PATCH", "/api/admin/users/uid_user/role", {"role": "admin"}),
        ("PATCH", "/api/admin/users/uid_user/status", {"is_suspended": True, "reason": "Abuse"}),
        ("POST", "/api/admin/items", {"_id": "new_pair", "text": "अ", "level": "beginner"}),
        ("PUT", "/api/admin/items/new_pair", {"meaning": "Updated meaning"}),
        ("DELETE", "/api/admin/items/new_pair", {"confirm": True}),
        ("PUT", "/api/admin/sounds/क", {"anatomical_tip": "Press the velum"}),
        ("POST", "/api/admin/cache/clear", {"confirm": True}),
        ("POST", "/api/admin/rate-limits/clear-expired", None),
        ("PUT", "/api/admin/settings/maintenance_mode", {"value": {"enabled": True}}),
        ("DELETE", "/api/admin/users/uid_user", {"confirm": True}),
    ]
    for method, path, body in mutations:
        resp = _call(client, method, path, body)
        assert resp.status_code < 400, f"{method} {path} -> {resp.status_code} {resp.text}"

    logs = fake.tables["admin_audit_logs"]
    assert len(logs) == len(mutations)
    assert all(log["actor_uid"] == "uid_admin" for log in logs)
    assert [log["action"] for log in logs] == [
        "user.role.update",
        "user.status.update",
        "item.create",
        "item.update",
        "item.delete",
        "sound.update",
        "cache.clear",
        "rate_limits.clear_expired",
        "settings.update",
        "user.delete",
    ]

    audit_resp = _call(client, "GET", "/api/admin/audit-logs?limit=3&offset=0")
    assert audit_resp.status_code == 200
    assert len(audit_resp.json()["logs"]) == 3
    assert audit_resp.json()["total"] == len(mutations)


def test_admin_delete_user_removes_firebase_auth_account(admin_env):
    client, fake, _, fb_deleted = admin_env

    refused = _call(client, "DELETE", "/api/admin/users/uid_user", {"confirm": False})
    assert refused.status_code == 400
    assert refused.json()["code"] == "CONFIRMATION_REQUIRED"

    resp = _call(client, "DELETE", "/api/admin/users/uid_user", {"confirm": True})
    assert resp.status_code == 200
    assert fb_deleted == ["uid_user"]
    assert resp.json()["firebase_auth_deleted"] is True
    assert not any(u["uid"] == "uid_user" for u in fake.tables["users"])
    assert not any(a["user_id"] == "uid_user" for a in fake.tables["attempts"])
    assert not any(t["user_id"] == "uid_user" for t in fake.tables["translations"])


def test_admin_content_and_settings_endpoints(admin_env):
    client, fake, db, _ = admin_env

    users = _call(client, "GET", "/api/admin/users?search=learner&limit=10&offset=0")
    assert users.status_code == 200
    assert users.json()["total"] == 1
    assert users.json()["users"][0]["_id"] == "uid_user"

    created = _call(client, "POST", "/api/admin/items", {"_id": "pair_ka_ga", "text": "क vs ग"})
    assert created.status_code == 201
    assert created.json()["item"]["_id"] == "pair_ka_ga"

    updated = _call(client, "PUT", "/api/admin/items/pair_ka_ga", {"level": "intermediate"})
    assert updated.status_code == 200
    assert updated.json()["item"]["level"] == "intermediate"
    assert any(i["id"] == "pair_ka_ga" and i["level"] == "intermediate" for i in fake.tables["practice_items"])

    sound = _call(client, "PUT", "/api/admin/sounds/क", {"anatomical_tip": "Back of tongue"})
    assert sound.status_code == 200
    assert sound.json()["sound"]["anatomical_tip"] == "Back of tongue"
    assert "क" not in db._sounds_cache  # cache invalidated on update
    assert db.get_sound("क")["roman"] == "ka"
    assert db.get_sound("क")["anatomical_tip"] == "Back of tongue"

    settings = _call(client, "GET", "/api/admin/settings")
    assert settings.json()["settings"]["maintenance_mode"] == {"enabled": False}
    assert settings.json()["settings"]["registrations_open"] == {"enabled": True}
    put = _call(client, "PUT", "/api/admin/settings/maintenance_mode", {"value": {"enabled": True}})
    assert put.status_code == 200
    assert _call(client, "GET", "/api/admin/settings").json()["settings"]["maintenance_mode"] == {"enabled": True}
    bool_put = _call(client, "PUT", "/api/admin/settings/maintenance_mode", {"value": False})
    assert bool_put.status_code == 200
    assert bool_put.json()["setting"]["value"] == {"enabled": False}

    assert len(fake.tables["translation_cache"]) == 1
    cleared = _call(client, "POST", "/api/admin/cache/clear", {"confirm": True})
    assert cleared.status_code == 200
    assert cleared.json()["rows_deleted"] == 1
    assert not fake.tables["translation_cache"]

    expired = _call(client, "POST", "/api/admin/rate-limits/clear-expired")
    assert expired.status_code == 200
    assert expired.json()["rows_deleted"] == 1
