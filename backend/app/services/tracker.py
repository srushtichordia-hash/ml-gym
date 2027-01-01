"""External TensorTonic practice tracker service."""

from __future__ import annotations

import re
import sqlite3
from datetime import datetime, timezone
from typing import Any

from app.curriculum_data import TOPIC_MAP
from app.db import utc_now_iso
from app.services.lessons import _maybe_mark_mastered, ensure_topic_revision_cards


def list_tracked_problems(conn: sqlite3.Connection) -> dict[str, Any]:
    """Return all tracked TensorTonic problems enriched with topic titles."""
    rows = conn.execute(
        """
        SELECT * FROM tensortonic_problems
        ORDER BY CASE WHEN assigned_date IS NOT NULL THEN 0 ELSE 1 END, id ASC
        """
    ).fetchall()
    problems = []
    for row in rows:
        item = dict(row)
        topic = TOPIC_MAP.get(item["topic_id"])
        item["topic_title"] = topic.title if topic else item["topic_id"]
        problems.append(item)

    today = datetime.now(timezone.utc).date().isoformat()
    assigned_today = [p for p in problems if p["assigned_date"] == today]
    return {"problems": problems, "assigned_today": assigned_today}


def _extract_problem_slug(url: str) -> str | None:
    """Extract canonical TensorTonic problem slug if URL targets /problems/<slug>."""
    match = re.search(r"tensortonic\.com/problems/([a-z0-9-]+)", url.strip().lower())
    return match.group(1) if match else None


def create_tracked_problem(
    conn: sqlite3.Connection,
    topic_id: str,
    title: str,
    url: str,
    difficulty_rating: int,
    assign_today: bool,
) -> dict[str, Any]:
    """Add a learner-entered TensorTonic problem URL linked to a curriculum topic without duplicates."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")
    if not url.startswith(("https://", "http://")):
        raise ValueError("Please enter a valid TensorTonic URL starting with https://")

    now = utc_now_iso()
    assigned_date = datetime.now(timezone.utc).date().isoformat() if assign_today else None
    clean_url = url.strip()
    clean_title = title.strip()
    pslug = _extract_problem_slug(clean_url)

    existing = None
    if pslug:
        existing = conn.execute(
            "SELECT * FROM tensortonic_problems WHERE problem_slug = ?", (pslug,)
        ).fetchone()
    if not existing:
        existing = conn.execute(
            "SELECT * FROM tensortonic_problems WHERE topic_id = ? AND lower(title) = ? AND url = ?",
            (topic_id, clean_title.lower(), clean_url),
        ).fetchone()

    if existing:
        if assigned_date and not existing["assigned_date"]:
            conn.execute(
                "UPDATE tensortonic_problems SET assigned_date = ?, updated_at = ? WHERE id = ?",
                (assigned_date, now, existing["id"]),
            )
            existing = conn.execute(
                "SELECT * FROM tensortonic_problems WHERE id = ?", (existing["id"],)
            ).fetchone()
        item = dict(existing)
        item["topic_title"] = TOPIC_MAP[item["topic_id"]].title
        return item

    cur = conn.execute(
        """
        INSERT INTO tensortonic_problems
        (topic_id, problem_slug, title, url, status, attempts, used_hints, used_solution,
         independently_reconstructed, difficulty_rating, notes, assigned_date, is_curated, updated_at)
        VALUES (?, ?, ?, ?, 'not_started', 0, 0, 0, 0, ?, '', ?, 0, ?)
        """,
        (topic_id, pslug, clean_title, clean_url, difficulty_rating, assigned_date, now),
    )
    row = conn.execute(
        "SELECT * FROM tensortonic_problems WHERE id = ?", (cur.lastrowid,)
    ).fetchone()
    item = dict(row)
    item["topic_title"] = TOPIC_MAP[topic_id].title
    return item


def update_tracked_problem(
    conn: sqlite3.Connection,
    problem_id: int,
    updates: dict[str, Any],
) -> dict[str, Any]:
    """Update status, attempts, hint/solution flags, reconstruction, difficulty, or notes."""
    existing = conn.execute(
        "SELECT * FROM tensortonic_problems WHERE id = ?", (problem_id,)
    ).fetchone()
    if not existing:
        raise ValueError(f"Problem {problem_id} not found")

    now = utc_now_iso()
    status = updates.get("status", existing["status"])
    attempts = updates.get("attempts", existing["attempts"])
    used_hints = int(bool(updates.get("used_hints", existing["used_hints"])))
    used_solution = int(bool(updates.get("used_solution", existing["used_solution"])))
    independently_reconstructed = int(
        bool(updates.get("independently_reconstructed", existing["independently_reconstructed"]))
    )
    difficulty_rating = updates.get("difficulty_rating", existing["difficulty_rating"])
    notes = updates.get("notes", existing["notes"])
    assigned_date = updates.get("assigned_date", existing["assigned_date"])

    conn.execute(
        """
        UPDATE tensortonic_problems
        SET status = ?, attempts = ?, used_hints = ?, used_solution = ?,
            independently_reconstructed = ?, difficulty_rating = ?, notes = ?,
            assigned_date = ?, updated_at = ?
        WHERE id = ?
        """,
        (
            status,
            attempts,
            used_hints,
            used_solution,
            independently_reconstructed,
            difficulty_rating,
            notes,
            assigned_date,
            now,
            problem_id,
        ),
    )

    topic_id = existing["topic_id"]
    ensure_topic_revision_cards(conn, topic_id)
    if used_solution == 1 and independently_reconstructed == 0:
        today = datetime.now(timezone.utc).date().isoformat()
        conn.execute(
            "UPDATE revision_cards SET due_date = ? WHERE topic_id = ?",
            (today, topic_id),
        )

    _maybe_mark_mastered(conn, topic_id)
    row = conn.execute(
        "SELECT * FROM tensortonic_problems WHERE id = ?", (problem_id,)
    ).fetchone()
    item = dict(row)
    item["topic_title"] = TOPIC_MAP[topic_id].title if topic_id in TOPIC_MAP else topic_id
    return item
