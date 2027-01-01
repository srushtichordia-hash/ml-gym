"""Milestone 5 tests: Socratic AI Mentor 5-hint progression, simpler mode, and adaptive recommendations."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db import init_db
from app.main import app


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_m5.db"
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db_file))
    init_db(db_file)
    with TestClient(app) as test_client:
        yield test_client


def test_socratic_mentor_5_hint_progression_and_simpler_fallback(client: TestClient):
    res = client.get("/api/mentor/thread?topic_id=dot-product")
    assert res.status_code == 200
    assert res.json()["thread"]["current_hint_level"] == 1

    # Walk through Hints 1 -> 5 progressively without full Python code solution
    for expected_level in range(1, 6):
        step = client.post(
            "/api/mentor/interact",
            json={"topic_id": "dot-product", "action": "next_hint", "message": ""},
        )
        assert step.status_code == 200
        msgs = step.json()["messages"]
        assert f"HINT {expected_level}" in msgs[-1]["content"]
        assert "def " not in msgs[-1]["content"]

    # Request simpler explanation
    simpler = client.post(
        "/api/mentor/interact",
        json={"topic_id": "dot-product", "action": "simpler", "message": ""},
    )
    assert simpler.status_code == 200
    assert simpler.json()["thread"]["simpler_depth"] == 1
    assert "[1, 2]" in simpler.json()["messages"][-1]["content"]

    # Review learner explanation
    review = client.post(
        "/api/mentor/interact",
        json={
            "topic_id": "dot-product",
            "action": "review_text",
            "message": "Loop over each index, multiply matching numbers, and sum them.",
        },
    )
    assert review.status_code == 200
    assert "step by step" in review.json()["messages"][-1]["content"]

    # Reset thread back to Hint 1
    reset = client.post("/api/mentor/reset", json={"topic_id": "dot-product"})
    assert reset.status_code == 200
    assert reset.json()["thread"]["current_hint_level"] == 1


def test_adaptive_recommendations_reflect_real_activity(client: TestClient):
    # Initially no fake recommendations
    dash_clean = client.get("/api/dashboard").json()
    assert dash_clean["recommendations"] == []

    # Mark a problem solved using solution without independent reconstruction
    problems = client.get("/api/tracker/problems").json()["problems"]
    client.patch(
        f"/api/tracker/problems/{problems[0]['id']}",
        json={
            "status": "completed",
            "attempts": 2,
            "used_solution": True,
            "independently_reconstructed": False,
        },
    )

    dash_after = client.get("/api/dashboard").json()
    rec_types = {r["type"] for r in dash_after["recommendations"]}
    assert "reconstruct" in rec_types
    assert "revision" in rec_types
