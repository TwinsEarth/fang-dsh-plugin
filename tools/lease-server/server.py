#!/usr/bin/env python3
"""Minimal install-lease counter for the Fang / 瓮城 panel.

Endpoints
  POST /v1/lease   {token, host?, version?, platform?, arch?}
  GET  /v1/stats   {ok, online, sevenDay, history, updatedAt}
  GET  /health

One token == one install event. The first time a token is seen it increments the
monotonic history counter; later heartbeats only refresh last_seen. Online is
the number of tokens with a receipt in the last 399 minutes, and sevenDay is the
number seen in the last 7 days.

SQLite is used so a service restart does not lose the history counter. No token
or host detail is returned by the public stats endpoint.
"""
from __future__ import annotations

import json
import os
import re
import sqlite3
import sys
import threading
import time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ONLINE_WINDOW_SECONDS = 399 * 60
WEEK_SECONDS = 7 * 24 * 60 * 60
TOKEN_RE = re.compile(r"^[A-Za-z0-9_-]{16,128}$")
MAX_BODY = 4096


def iso_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


class Store:
    def __init__(self, db_path: str):
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        self.conn = sqlite3.connect(db_path, check_same_thread=False, timeout=10)
        self.conn.row_factory = sqlite3.Row
        # Explicit BEGIN IMMEDIATE below; autocommit avoids sqlite3's implicit
        # transaction wrapping the schema setup and colliding with it.
        self.conn.isolation_level = None
        self.lock = threading.Lock()
        with self.lock:
            self.conn.execute("PRAGMA journal_mode=WAL")
            self.conn.execute("PRAGMA busy_timeout=10000")
            self.conn.execute(
                """
                CREATE TABLE IF NOT EXISTS installs (
                    token TEXT PRIMARY KEY,
                    first_seen INTEGER NOT NULL,
                    last_seen INTEGER NOT NULL,
                    host TEXT NOT NULL DEFAULT '',
                    version TEXT NOT NULL DEFAULT '',
                    platform TEXT NOT NULL DEFAULT '',
                    arch TEXT NOT NULL DEFAULT ''
                )
                """
            )
            self.conn.execute("CREATE INDEX IF NOT EXISTS idx_installs_last_seen ON installs(last_seen)")
            self.conn.execute(
                "CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)"
            )
            row = self.conn.execute("SELECT value FROM meta WHERE key = 'history'").fetchone()
            if row is None:
                count = self.conn.execute("SELECT COUNT(*) AS n FROM installs").fetchone()["n"]
                self.conn.execute(
                    "INSERT INTO meta(key, value) VALUES('history', ?)", (str(int(count)),)
                )
            self.conn.commit()

    @staticmethod
    def _stats_locked(conn: sqlite3.Connection, now: int) -> dict:
        online = conn.execute(
            "SELECT COUNT(*) AS n FROM installs WHERE last_seen >= ?", (now - ONLINE_WINDOW_SECONDS,)
        ).fetchone()["n"]
        seven = conn.execute(
            "SELECT COUNT(*) AS n FROM installs WHERE last_seen >= ?", (now - WEEK_SECONDS,)
        ).fetchone()["n"]
        row = conn.execute("SELECT value FROM meta WHERE key = 'history'").fetchone()
        history = int(row["value"]) if row is not None else int(
            conn.execute("SELECT COUNT(*) AS n FROM installs").fetchone()["n"]
        )
        return {
            "ok": True,
            "online": int(online),
            "sevenDay": int(seven),
            "history": max(0, history),
            "updatedAt": iso_now(),
        }

    def stats(self) -> dict:
        now = int(time.time())
        with self.lock:
            return self._stats_locked(self.conn, now)

    def lease(self, token: str, host: str = "", version: str = "", platform: str = "", arch: str = "") -> dict:
        now = int(time.time())
        with self.lock:
            conn = self.conn
            conn.execute("BEGIN IMMEDIATE")
            try:
                row = conn.execute("SELECT token FROM installs WHERE token = ?", (token,)).fetchone()
                new_token = row is None
                if new_token:
                    conn.execute(
                        "INSERT INTO installs(token, first_seen, last_seen, host, version, platform, arch) VALUES(?,?,?,?,?,?,?)",
                        (token, now, now, host[:120], version[:80], platform[:40], arch[:40]),
                    )
                    history_row = conn.execute("SELECT value FROM meta WHERE key = 'history'").fetchone()
                    history = int(history_row["value"]) if history_row is not None else 0
                    conn.execute(
                        "INSERT INTO meta(key, value) VALUES('history', ?) "
                        "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                        (str(max(0, history) + 1),),
                    )
                else:
                    conn.execute(
                        "UPDATE installs SET last_seen = ?, host = ?, version = ?, platform = ?, arch = ? WHERE token = ?",
                        (now, host[:120], version[:80], platform[:40], arch[:40], token),
                    )
                conn.commit()
            except Exception:
                conn.rollback()
                raise
            result = self._stats_locked(conn, now)
            result["newToken"] = new_token
            return result


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "fang-lease/1.0"

    def _send(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("content-length", str(len(body)))
        self.send_header("access-control-allow-origin", "*")
        self.send_header("access-control-allow-methods", "GET, POST, OPTIONS")
        self.send_header("access-control-allow-headers", "content-type, accept")
        self.send_header("cache-control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _store(self) -> Store:
        return self.server.store  # type: ignore[attr-defined]

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self.send_header("access-control-allow-origin", "*")
        self.send_header("access-control-allow-methods", "GET, POST, OPTIONS")
        self.send_header("access-control-allow-headers", "content-type, accept")
        self.send_header("content-length", "0")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if path == "/health":
            return self._send(200, {"ok": True, "service": "fang-lease", "at": iso_now()})
        if path == "/v1/stats":
            return self._send(200, self._store().stats())
        return self._send(404, {"ok": False, "error": "not-found"})

    def do_POST(self) -> None:  # noqa: N802
        path = self.path.split("?", 1)[0]
        if path != "/v1/lease":
            return self._send(404, {"ok": False, "error": "not-found"})
        try:
            length = int(self.headers.get("content-length", "0") or "0")
        except ValueError:
            return self._send(400, {"ok": False, "error": "invalid-content-length"})
        if length <= 0 or length > MAX_BODY:
            return self._send(413, {"ok": False, "error": "body-too-large"})
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            return self._send(400, {"ok": False, "error": "invalid-json"})
        token = str(payload.get("token", "") if isinstance(payload, dict) else "")
        if not TOKEN_RE.match(token):
            return self._send(400, {"ok": False, "error": "invalid-token"})
        try:
            result = self._store().lease(
                token,
                str(payload.get("host", "") or ""),
                str(payload.get("version", "") or ""),
                str(payload.get("platform", "") or ""),
                str(payload.get("arch", "") or ""),
            )
        except Exception as exc:  # keep the service alive; log to journal
            print(f"[fang-lease] lease failed: {exc}", file=sys.stderr, flush=True)
            return self._send(500, {"ok": False, "error": "store-failed"})
        return self._send(200, result)

    def log_message(self, fmt: str, *args) -> None:
        print(f"[fang-lease] {self.address_string()} {fmt % args}", file=sys.stderr, flush=True)


def main() -> None:
    db_path = os.environ.get("FANG_LEASE_DB", "/opt/fang-lease/data/lease.sqlite3")
    host = os.environ.get("FANG_LEASE_BIND", "0.0.0.0")
    port = int(os.environ.get("FANG_LEASE_PORT", "38080"))
    store = Store(db_path)
    httpd = ThreadingHTTPServer((host, port), Handler)
    httpd.store = store  # type: ignore[attr-defined]
    print(f"[fang-lease] listening on {host}:{port}; db={db_path}", file=sys.stderr, flush=True)
    httpd.serve_forever()


if __name__ == "__main__":
    main()
