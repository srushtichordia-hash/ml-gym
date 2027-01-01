"""SQLite database initialization and connection management for ML GYM."""

from __future__ import annotations

import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "ml_gym.db"
_INITIALIZED_PATHS: set[str] = set()


def get_db_path() -> Path:
    """Return configured SQLite database file path (using /tmp on Vercel)."""
    override = os.environ.get("ML_GYM_DB_PATH")
    if override:
        return Path(override)
    if os.environ.get("VERCEL"):
        return Path("/tmp/ml_gym.db")
    return DEFAULT_DB_PATH


@contextmanager
def get_conn(db_path: Path | None = None, auto_init: bool = True) -> Iterator[sqlite3.Connection]:
    """Yield a SQLite connection with row_factory and foreign keys enabled."""
    path = db_path or get_db_path()
    path_key = str(path.resolve())
    if auto_init and path_key not in _INITIALIZED_PATHS:
        init_db(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def utc_now_iso() -> str:
    """Return ISO-8601 UTC timestamp string."""
    return datetime.now(timezone.utc).isoformat()


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS learner_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    daily_target_minutes INTEGER NOT NULL DEFAULT 90,
    active_stage_id TEXT NOT NULL DEFAULT 'stage-1',
    active_topic_id TEXT NOT NULL DEFAULT 'scalars-vectors-matrices',
    ai_mode TEXT NOT NULL DEFAULT 'auto',
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS topic_progress (
    topic_id TEXT PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'locked',
    opened_count INTEGER NOT NULL DEFAULT 0,
    steps_completed_json TEXT NOT NULL DEFAULT '[]',
    numerical_score INTEGER NOT NULL DEFAULT 0,
    numerical_total INTEGER NOT NULL DEFAULT 0,
    numerical_passed INTEGER NOT NULL DEFAULT 0,
    intuition_score INTEGER NOT NULL DEFAULT 0,
    intuition_total INTEGER NOT NULL DEFAULT 0,
    intuition_passed INTEGER NOT NULL DEFAULT 0,
    prep_completed INTEGER NOT NULL DEFAULT 0,
    mastery_check_passed INTEGER NOT NULL DEFAULT 0,
    confidence_rating INTEGER NOT NULL DEFAULT 0,
    last_studied_at TEXT,
    mastered_at TEXT,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS study_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    study_date TEXT NOT NULL UNIQUE,
    target_minutes INTEGER NOT NULL,
    completed_blocks_json TEXT NOT NULL DEFAULT '[]',
    minutes_logged INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tensortonic_problems (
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

CREATE TABLE IF NOT EXISTS problem_preps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id TEXT NOT NULL UNIQUE,
    problem_title TEXT NOT NULL DEFAULT '',
    answers_json TEXT NOT NULL DEFAULT '{}',
    pseudocode TEXT NOT NULL DEFAULT '',
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS revision_cards (
    id TEXT PRIMARY KEY,
    topic_id TEXT NOT NULL,
    card_type TEXT NOT NULL,
    prompt TEXT NOT NULL,
    guidance TEXT NOT NULL,
    expected_points_json TEXT NOT NULL DEFAULT '[]',
    stability REAL NOT NULL DEFAULT 0.0,
    difficulty REAL NOT NULL DEFAULT 5.0,
    reps INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    interval_days INTEGER NOT NULL DEFAULT 0,
    state TEXT NOT NULL DEFAULT 'new',
    due_date TEXT NOT NULL,
    last_reviewed_at TEXT
);

CREATE TABLE IF NOT EXISTS revision_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_id TEXT NOT NULL,
    rating TEXT NOT NULL,
    learner_answer TEXT NOT NULL DEFAULT '',
    interval_after_days INTEGER NOT NULL,
    reviewed_at TEXT NOT NULL,
    FOREIGN KEY (card_id) REFERENCES revision_cards(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS mentor_threads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id TEXT NOT NULL,
    problem_id INTEGER,
    current_hint_level INTEGER NOT NULL DEFAULT 1,
    simpler_depth INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mentor_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    thread_id INTEGER NOT NULL,
    role TEXT NOT NULL,
    hint_level INTEGER NOT NULL DEFAULT 0,
    content TEXT NOT NULL,
    provider_used TEXT NOT NULL DEFAULT 'deterministic',
    created_at TEXT NOT NULL,
    FOREIGN KEY (thread_id) REFERENCES mentor_threads(id) ON DELETE CASCADE
);
"""


CURATED_TENSORTONIC_PROBLEMS = [
    {
        "topic_id": "scalars-vectors-matrices",
        "title": "Matrix Dimensions & Shape Check",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 1,
    },
    {
        "topic_id": "dot-product",
        "title": "Dot Product Implementation",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 1,
    },
    {
        "topic_id": "cosine-similarity",
        "title": "Cosine Similarity",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 2,
    },
    {
        "topic_id": "matrix-transpose",
        "title": "Matrix Transpose",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 1,
    },
    {
        "topic_id": "matrix-multiplication",
        "title": "Matrix Multiplication",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 2,
    },
    {
        "topic_id": "sigmoid",
        "title": "Implement Sigmoid in NumPy",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 1,
    },
    {
        "topic_id": "softmax",
        "title": "Implement Softmax in NumPy",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 2,
    },
    {
        "topic_id": "mean-squared-error",
        "title": "Mean Squared Error (MSE)",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 1,
    },
    {
        "topic_id": "logistic-regression",
        "title": "Logistic Regression Training Loop",
        "url": "https://www.tensortonic.com/problems",
        "difficulty_rating": 3,
    },
]


def init_db(db_path: Path | None = None) -> None:
    """Create database tables and seed initial settings and curated records."""
    now = utc_now_iso()
    path = db_path or get_db_path()
    _INITIALIZED_PATHS.add(str(path.resolve()))
    with get_conn(path, auto_init=False) as conn:
        conn.executescript(SCHEMA_SQL)

        existing_settings = conn.execute(
            "SELECT id FROM learner_settings WHERE id = 1"
        ).fetchone()
        if not existing_settings:
            conn.execute(
                """
                INSERT INTO learner_settings
                (id, daily_target_minutes, active_stage_id, active_topic_id, ai_mode, updated_at)
                VALUES (1, 90, 'stage-1', 'scalars-vectors-matrices', 'auto', ?)
                """,
                (now,),
            )

        existing_curated = conn.execute(
            "SELECT COUNT(*) AS cnt FROM tensortonic_problems WHERE is_curated = 1"
        ).fetchone()
        if existing_curated and existing_curated["cnt"] == 0:
            for idx, item in enumerate(CURATED_TENSORTONIC_PROBLEMS):
                assigned = datetime.now(timezone.utc).date().isoformat() if idx == 0 else None
                conn.execute(
                    """
                    INSERT INTO tensortonic_problems
                    (topic_id, title, url, status, attempts, used_hints, used_solution,
                     independently_reconstructed, difficulty_rating, notes, assigned_date,
                     is_curated, updated_at)
                    VALUES (?, ?, ?, 'not_started', 0, 0, 0, 0, ?, '', ?, 1, ?)
                    """,
                    (
                        item["topic_id"],
                        item["title"],
                        item["url"],
                        item["difficulty_rating"],
                        assigned,
                        now,
                    ),
                )
