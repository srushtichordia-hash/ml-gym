"""Deployment readiness tests: /tmp fallback on Vercel and state export/import roundtrip."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db import _INITIALIZED_PATHS, get_db_path, init_db
from app.main import app


def test_vercel_env_uses_tmp_sqlite_path(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.delenv("ML_GYM_DB_PATH", raising=False)
    monkeypatch.setenv("VERCEL", "1")
    assert get_db_path() == Path("/tmp/ml_gym.db")


def test_state_export_and_import_roundtrip(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db1 = tmp_path / "db1.db"
    _INITIALIZED_PATHS.clear()
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db1))
    init_db(db1)

    with TestClient(app) as client:
        client.post("/api/topics/scalars-vectors-matrices/open")
        client.post("/api/planner/today/toggle", json={"block_id": "concept", "completed": True})
        snapshot = client.get("/api/state/export").json()
        assert snapshot["has_activity"] is True

    # Simulate cold start on a fresh SQLite DB
    db2 = tmp_path / "db2.db"
    _INITIALIZED_PATHS.clear()
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db2))
    init_db(db2)

    with TestClient(app) as client2:
        before = client2.get("/api/state/export").json()
        assert before["has_activity"] is False
        restored = client2.post("/api/state/import", json=snapshot)
        assert restored.status_code == 200
        dash = client2.get("/api/dashboard").json()
        assert dash["current_topic"]["status"] == "in_progress"
        assert dash["today_plan"]["minutes_logged"] == 20
