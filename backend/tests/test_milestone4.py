"""Milestone 4 tests: TensorTonic practice tracker and FSRS spaced repetition."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db import init_db
from app.main import app


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_m4.db"
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db_file))
    init_db(db_file)
    with TestClient(app) as test_client:
        yield test_client


def test_tensortonic_tracker_crud_and_dashboard_metrics(client: TestClient):
    res = client.get("/api/tracker/problems")
    assert res.status_code == 200
    initial = res.json()["problems"]
    assert len(initial) >= 5

    # Add a custom TensorTonic problem
    created = client.post(
        "/api/tracker/problems",
        json={
            "topic_id": "dot-product",
            "title": "Custom Dot Product Drill",
            "url": "https://www.tensortonic.com/problems/dot-product",
            "difficulty_rating": 2,
            "assign_today": True,
        },
    )
    assert created.status_code == 200
    prob_id = created.json()["id"]

    # Mark first curated problem solved solo, custom solved with solution
    client.patch(
        f"/api/tracker/problems/{initial[0]['id']}",
        json={"status": "completed", "attempts": 1, "used_hints": False, "used_solution": False},
    )
    client.patch(
        f"/api/tracker/problems/{prob_id}",
        json={
            "status": "completed",
            "attempts": 3,
            "used_solution": True,
            "independently_reconstructed": False,
            "notes": "Need to practice again tomorrow",
        },
    )

    dash = client.get("/api/dashboard").json()
    assert dash["problems_attempted"] == 2
    assert dash["independently_solved"] == 1
    assert dash["solved_with_assistance"] == 1


def test_fsrs_revision_intervals_progress_and_reset_on_lapse(client: TestClient):
    # Create a card due today
    card = client.post(
        "/api/revision/cards",
        json={
            "topic_id": "dot-product",
            "card_type": "mistake",
            "prompt": "Why does zip(a, b) silently drop mismatches?",
            "guidance": "zip stops at the shorter list length unless you validate lengths first.",
        },
    )
    assert card.status_code == 200
    card_id = card.json()["id"]

    queue = client.get("/api/revision/queue").json()
    assert queue["due_count"] >= 1

    # Good ratings step through canonical 1 -> 3 -> 7 -> 14 -> 30 intervals
    r1 = client.post(f"/api/revision/cards/{card_id}/review", json={"rating": "good"}).json()
    assert r1["interval_days"] == 3
    r2 = client.post(f"/api/revision/cards/{card_id}/review", json={"rating": "good"}).json()
    assert r2["interval_days"] == 7
    r3 = client.post(f"/api/revision/cards/{card_id}/review", json={"rating": "good"}).json()
    assert r3["interval_days"] == 14
    r4 = client.post(f"/api/revision/cards/{card_id}/review", json={"rating": "good"}).json()
    assert r4["interval_days"] == 30

    # Again resets to 1d and records a lapse
    lapse = client.post(f"/api/revision/cards/{card_id}/review", json={"rating": "again"}).json()
    assert lapse["interval_days"] == 1
    assert lapse["lapses"] == 1
