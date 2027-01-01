"""Milestone 3 tests: 10-question Problem-Solving Intuition Builder persistence."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db import init_db
from app.main import app


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_m3.db"
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db_file))
    init_db(db_file)
    with TestClient(app) as test_client:
        yield test_client


def test_problem_prep_10_questions_and_completion_persistence(client: TestClient):
    res = client.get("/api/prep/scalars-vectors-matrices")
    assert res.status_code == 200
    data = res.json()
    assert len(data["questions"]) == 10
    assert data["completed"] is False

    # Partial draft should save without falsely marking prep complete
    draft_res = client.put(
        "/api/prep/scalars-vectors-matrices",
        json={"answers": {"q1": "Count rows and cols"}, "pseudocode": "pass"},
    )
    assert draft_res.status_code == 200
    assert draft_res.json()["completed"] is False

    # Complete 6+ answers and meaningful pseudocode -> prep_completed becomes True
    full_answers = {
        f"q{i}": f"Clear answer for question {i}" for i in range(1, 10)
    }
    complete_res = client.put(
        "/api/prep/scalars-vectors-matrices",
        json={
            "answers": full_answers,
            "pseudocode": "1. Check if matrix is empty\n2. Count rows = len(M)\n3. Count cols = len(M[0])\n4. Return (rows, cols)",
        },
    )
    assert complete_res.status_code == 200
    assert complete_res.json()["completed"] is True
    assert complete_res.json()["mastery"]["prep_completed"] is True
