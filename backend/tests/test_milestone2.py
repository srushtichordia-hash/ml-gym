"""Milestone 2 tests: all 15 lessons structure, grading, and mastery unlock gates."""

from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db import get_conn, init_db
from app.lessons import LESSONS_BY_ID
from app.main import app


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_m2.db"
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db_file))
    init_db(db_file)
    with TestClient(app) as test_client:
        yield test_client


def test_all_15_required_lessons_authored_with_10_steps():
    expected_ids = {
        "scalars-vectors-matrices",
        "vector-addition",
        "dot-product",
        "vector-magnitude",
        "cosine-similarity",
        "matrix-transpose",
        "matrix-multiplication",
        "mean-and-variance",
        "standardization",
        "min-max-normalization",
        "euclidean-distance",
        "sigmoid",
        "softmax",
        "mean-squared-error",
        "linear-regression-prediction",
    }
    assert set(LESSONS_BY_ID.keys()) == expected_ids

    required_labels = [
        "WHAT",
        "WHY",
        "ANALOGY",
        "VISUAL",
        "NUMBERS",
        "MATHEMATICS",
        "BREAKDOWN",
        "DRY RUN",
        "ML CONNECTION",
        "IMPLEMENTATION THINKING",
    ]
    for topic_id, lesson in LESSONS_BY_ID.items():
        labels = [s["label"] for s in lesson["steps"]]
        assert labels == required_labels, f"{topic_id} missing exact 10-step sequence"
        assert len(lesson["numerical_exercises"]) >= 1
        assert len(lesson["intuition_questions"]) >= 1
        assert len(lesson["common_mistakes"]) >= 1


def test_mastery_gate_requires_all_checks_before_unlocking_next_topic(client: TestClient):
    res = client.get("/api/lessons/scalars-vectors-matrices")
    assert res.status_code == 200
    data = res.json()
    assert len(data["lesson"]["steps"]) == 10

    # Complete all 10 steps
    for step_num in range(1, 11):
        step_res = client.post(
            "/api/lessons/scalars-vectors-matrices/step",
            json={"step_number": step_num},
        )
        assert step_res.status_code == 200
        assert step_res.json()["mastery"]["mastered"] is False

    # Pass numerical exercises
    num_res = client.post(
        "/api/lessons/scalars-vectors-matrices/submit-numerical",
        json={"answers": {"svm-ex-1": 20, "svm-ex-2": 1, "svm-ex-3": 6}},
    )
    assert num_res.status_code == 200
    assert num_res.json()["passed"] is True
    assert num_res.json()["mastery"]["mastered"] is False

    # Pass intuition questions
    int_res = client.post(
        "/api/lessons/scalars-vectors-matrices/submit-intuition",
        json={"answers": {"svm-iq-1": 0, "svm-iq-2": 1}},
    )
    assert int_res.status_code == 200
    assert int_res.json()["passed"] is True
    assert int_res.json()["mastery"]["mastered"] is False

    # Still locked until Problem Prep and Mastery Check are completed
    with get_conn() as conn:
        conn.execute(
            "UPDATE topic_progress SET prep_completed = 1 WHERE topic_id = 'scalars-vectors-matrices'"
        )

    mastery_res = client.post(
        "/api/lessons/scalars-vectors-matrices/mastery-check",
        json={
            "confidence_rating": 4,
            "own_words_summary": "A scalar is one number, a vector is a list, and a matrix is a table of rows and columns.",
        },
    )
    assert mastery_res.status_code == 200
    assert mastery_res.json()["mastery"]["mastered"] is True
    assert mastery_res.json()["status"] == "mastered"

    # Now vector-addition should be unlocked!
    cur = client.get("/api/curriculum").json()
    stage1_topics = {t["id"]: t for t in cur["stages"][0]["topics"]}
    assert stage1_topics["vector-addition"]["status"] == "available"
