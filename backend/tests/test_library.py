"""Tests for the complete 909-problem TensorTonic library and tailored Problem Prep."""

from __future__ import annotations

import sqlite3
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.curriculum_data import STAGE_MAP, TOPIC_MAP
from app.db import _INITIALIZED_PATHS, init_db
from app.main import app
from app.services.library import get_catalog


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    db_file = tmp_path / "test_library.db"
    _INITIALIZED_PATHS.clear()
    monkeypatch.setenv("ML_GYM_DB_PATH", str(db_file))
    init_db(db_file)
    with TestClient(app) as test_client:
        yield test_client


def test_complete_catalog_integrity_and_stage_distribution():
    catalog = get_catalog()
    assert len(catalog) == 909

    slugs = [p["slug"] for p in catalog]
    nums = [p["tensortonic_number"] for p in catalog]
    orders = [p["learning_order"] for p in catalog]

    assert len(set(slugs)) == 909
    assert len(set(nums)) == 909
    assert orders == list(range(1, 910))

    stages_seen = {p["stage_id"] for p in catalog}
    assert stages_seen == set(STAGE_MAP.keys())

    public_count = sum(1 for p in catalog if not p["is_premium"])
    premium_count = sum(1 for p in catalog if p["is_premium"])
    assert public_count == 453
    assert premium_count == 456

    for p in catalog:
        assert p["url"] == f"https://www.tensortonic.com/problems/{p['slug']}"
        assert p["topic_id"] in TOPIC_MAP
        for rel in p["related_topic_ids"]:
            assert rel in TOPIC_MAP
        assert len(p["prep_blueprint"]["questions"]) == 10


def test_library_search_filters_stage_topic_and_sort(client: TestClient):
    # Full metadata + pagination check
    res = client.get("/api/library/problems?limit=50&offset=0")
    assert res.status_code == 200
    body = res.json()
    assert body["total_catalog"] == 909
    assert body["filtered_total"] == 909
    assert len(body["problems"]) == 50
    assert len(body["stages"]) == 8
    assert sum(body["stage_counts"].values()) == 909

    # Filter by availability
    pub = client.get("/api/library/problems?availability=public&limit=10").json()
    assert pub["filtered_total"] == 453
    assert all(p["availability"] == "public" for p in pub["problems"])

    # Filter by stage & difficulty
    s1_easy = client.get("/api/library/problems?stage_id=stage-1&difficulty=Easy&limit=200").json()
    assert s1_easy["filtered_total"] > 0
    assert all(p["stage_id"] == "stage-1" and p["difficulty"] == "Easy" for p in s1_easy["problems"])

    # Filter by topic includes related topics with zero duplicate slugs
    dp = client.get("/api/library/problems?topic_id=dot-product&limit=200").json()
    dp_slugs = [p["slug"] for p in dp["problems"]]
    assert len(dp_slugs) == len(set(dp_slugs))
    assert "dot-product" in dp_slugs

    # Search by problem name
    search = client.get("/api/library/problems?q=Cosine%20Similarity&limit=50").json()
    assert search["filtered_total"] >= 1
    assert any("Cosine Similarity" in p["title"] for p in search["problems"])

    # Sort by number
    by_num = client.get("/api/library/problems?sort=number&limit=10").json()["problems"]
    assert [p["tensortonic_number"] for p in by_num] == sorted(
        p["tensortonic_number"] for p in by_num
    )


def test_library_progress_logging_no_duplicates_and_problem_specific_prep(client: TestClient):
    # Log multiple updates to same problem slug; ensure no duplicate tracker rows
    r1 = client.post(
        "/api/library/problems/la-linear-combination/log",
        json={
            "status": "attempted",
            "attempts": 1,
            "notes": "First pass check",
            "assign_today": True,
        },
    )
    assert r1.status_code == 200
    assert r1.json()["status"] == "attempted"
    assert r1.json()["attempts"] == 1

    r2 = client.post(
        "/api/library/problems/la-linear-combination/log",
        json={
            "status": "completed",
            "attempts": 2,
            "used_hints": False,
            "used_solution": False,
            "independently_reconstructed": True,
            "notes": "Cleanly implemented without hints",
        },
    )
    assert r2.status_code == 200
    assert r2.json()["status"] == "completed"
    assert r2.json()["attempts"] == 2

    tracked = client.get("/api/tracker/problems").json()["problems"]
    matching = [p for p in tracked if p.get("problem_slug") == "la-linear-combination"]
    assert len(matching) == 1

    # Problem-specific Problem Prep
    prep = client.get("/api/prep/problem/la-linear-combination")
    assert prep.status_code == 200
    prep_json = prep.json()
    assert prep_json["problem_slug"] == "la-linear-combination"
    assert "Linear Combination" in prep_json["guidance"]["problem_name"]
    assert prep_json["tensortonic_url"] == "https://www.tensortonic.com/problems/la-linear-combination"

    saved_prep = client.put(
        "/api/prep/problem/la-linear-combination",
        json={
            "answers": {f"q{i}": "Detailed reasoning step" for i in range(1, 10)},
            "pseudocode": "1. Validate weights\n2. Scale each vector\n3. Sum elementwise",
        },
    )
    assert saved_prep.status_code == 200
    assert saved_prep.json()["completed"] is True

    # Verify prep completion reflects in library query
    lib_check = client.get("/api/library/problems?q=la-linear-combination").json()
    item = next(p for p in lib_check["problems"] if p["slug"] == "la-linear-combination")
    assert item["prep_completed"] is True
    assert item["status"] == "completed"


def test_schema_migration_preserves_existing_learner_records(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    legacy_db = tmp_path / "legacy.db"
    conn = sqlite3.connect(str(legacy_db))
    conn.executescript(
        """
        CREATE TABLE learner_settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            daily_target_minutes INTEGER NOT NULL DEFAULT 90,
            active_stage_id TEXT NOT NULL DEFAULT 'stage-1',
            active_topic_id TEXT NOT NULL DEFAULT 'scalars-vectors-matrices',
            ai_mode TEXT NOT NULL DEFAULT 'auto',
            updated_at TEXT NOT NULL
        );
        INSERT INTO learner_settings VALUES (1, 90, 'stage-1', 'dot-product', 'auto', '2027-01-01T00:00:00Z');
        CREATE TABLE tensortonic_problems (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id TEXT NOT NULL,
            title TEXT NOT NULL,
            url TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'not_started',
            attempts INTEGER NOT NULL DEFAULT 0,
            used_hints INTEGER NOT NULL DEFAULT 0,
            used_solution INTEGER NOT NULL DEFAULT 0,
            independently_reconstructed INTEGER NOT NULL DEFAULT 0,
            difficulty_rating INTEGER NOT NULL DEFAULT 3,
            notes TEXT NOT NULL DEFAULT '',
            assigned_date TEXT,
            is_curated INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
        );
        INSERT INTO tensortonic_problems
        (topic_id, title, url, status, attempts, notes, is_curated, updated_at)
        VALUES ('dot-product', 'My Old Custom Problem', 'https://www.tensortonic.com/problems/dot-product', 'completed', 2, 'Kept note', 0, '2027-01-01T00:00:00Z');
        CREATE TABLE problem_preps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id TEXT NOT NULL UNIQUE,
            problem_title TEXT NOT NULL DEFAULT '',
            answers_json TEXT NOT NULL DEFAULT '{}',
            pseudocode TEXT NOT NULL DEFAULT '',
            completed INTEGER NOT NULL DEFAULT 0,
            updated_at TEXT NOT NULL
        );
        INSERT INTO problem_preps
        (topic_id, problem_title, answers_json, pseudocode, completed, updated_at)
        VALUES ('dot-product', 'Dot Product', '{"q1": "Legacy answer"}', 'legacy pseudocode lines here', 1, '2027-01-01T00:00:00Z');
        """
    )
    conn.commit()
    conn.close()

    _INITIALIZED_PATHS.clear()
    monkeypatch.setenv("ML_GYM_DB_PATH", str(legacy_db))
    init_db(legacy_db)

    with TestClient(app) as c:
        tracked = c.get("/api/tracker/problems").json()["problems"]
        assert any(p["title"] == "My Old Custom Problem" and p["notes"] == "Kept note" for p in tracked)
        old_prep = c.get("/api/prep/dot-product").json()
        assert old_prep["completed"] is True
        assert old_prep["answers"]["q1"] == "Legacy answer"
