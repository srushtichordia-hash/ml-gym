"""Milestone 1 tests: SQLite init, prerequisite locking, real dashboard stats, and planner."""

from __future__ import annotations

import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db import init_db
from app.main import app


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_ml_gym.db"
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db_file))
    init_db(db_file)
    with TestClient(app) as test_client:
        yield test_client


def test_health_and_initial_dashboard_zero_fake_stats(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    dash = client.get("/api/dashboard")
    assert dash.status_code == 200
    data = dash.json()
    assert data["current_stage"]["id"] == "stage-1"
    assert data["current_topic"]["id"] == "scalars-vectors-matrices"
    assert data["daily_streak"] == 0
    assert data["topics_completed"] == 0
    assert data["problems_attempted"] == 0
    assert data["independently_solved"] == 0
    assert data["solved_with_assistance"] == 0
    assert len(data["weekly_progress"]) == 7
    assert all(day["minutes_logged"] == 0 for day in data["weekly_progress"])
    assert data["today_plan"]["target_minutes"] == 90
    assert sum(b["minutes"] for b in data["today_plan"]["blocks"]) == 90


def test_curriculum_prerequisite_locking(client: TestClient):
    cur = client.get("/api/curriculum")
    assert cur.status_code == 200
    stages = cur.json()["stages"]
    assert len(stages) == 8

    stage1_topics = {t["id"]: t for t in stages[0]["topics"]}
    assert stage1_topics["scalars-vectors-matrices"]["status"] == "available"
    assert stage1_topics["vector-addition"]["status"] == "locked"
    assert stage1_topics["dot-product"]["status"] == "locked"

    # Opening a locked topic must be rejected
    locked_open = client.post("/api/topics/vector-addition/open")
    assert locked_open.status_code == 403

    # Opening an available topic moves it to in_progress, NOT mastered, and keeps dependents locked
    ok_open = client.post("/api/topics/scalars-vectors-matrices/open")
    assert ok_open.status_code == 200
    assert ok_open.json()["status"] == "in_progress"

    cur_after = client.get("/api/curriculum").json()["stages"]
    stage1_after = {t["id"]: t for t in cur_after[0]["topics"]}
    assert stage1_after["scalars-vectors-matrices"]["status"] == "in_progress"
    assert stage1_after["vector-addition"]["status"] == "locked"


def test_daily_planner_toggle_and_settings_scaling(client: TestClient):
    toggled = client.post(
        "/api/planner/today/toggle",
        json={"block_id": "concept", "completed": True},
    )
    assert toggled.status_code == 200
    plan = toggled.json()
    assert plan["minutes_logged"] == 20

    dash = client.get("/api/dashboard").json()
    assert dash["daily_streak"] == 1

    # Change daily target to 60m and verify proportional scaling sums to 60
    updated = client.put("/api/settings", json={"daily_target_minutes": 60, "ai_mode": "auto"})
    assert updated.status_code == 200
    plan_60 = client.get("/api/planner/today").json()
    assert plan_60["target_minutes"] == 60
    assert sum(b["minutes"] for b in plan_60["blocks"]) == 60
