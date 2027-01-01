"""Problem-Solving Intuition Builder persistence and validation."""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from app.curriculum_data import TOPIC_MAP
from app.db import utc_now_iso
from app.lessons import LESSONS_BY_ID
from app.services.lessons import _maybe_mark_mastered
from app.services.mastery import record_topic_open

PREP_QUESTIONS = [
    {"id": "q1", "label": "1. What is the problem asking?"},
    {"id": "q2", "label": "2. What are the inputs (and their shapes/types)?"},
    {"id": "q3", "label": "3. What should the output be?"},
    {"id": "q4", "label": "4. What mathematical concept is relevant?"},
    {"id": "q5", "label": "5. Can we solve a tiny example manually?"},
    {"id": "q6", "label": "6. What operations are necessary?"},
    {"id": "q7", "label": "7. How can we divide the problem into smaller steps?"},
    {"id": "q8", "label": "8. What could go wrong?"},
    {"id": "q9", "label": "9. What edge cases should we consider?"},
    {"id": "q10", "label": "10. Write your pseudocode (in plain English, before coding)."},
]


def get_problem_prep(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Load saved 10-step problem prep for a topic."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")

    row = conn.execute(
        "SELECT * FROM problem_preps WHERE topic_id = ?", (topic_id,)
    ).fetchone()
    lesson = LESSONS_BY_ID.get(topic_id)
    guidance = (
        lesson["prep_guidance"]
        if lesson
        else {
            "problem_name": TOPIC_MAP[topic_id].tensortonic_title or TOPIC_MAP[topic_id].title,
            "tiny_example": "Pick a 2-number example and trace it by hand.",
            "edge_cases": ["Empty input", "Shape mismatch", "Zero division"],
        }
    )

    return {
        "topic_id": topic_id,
        "topic_title": TOPIC_MAP[topic_id].title,
        "tensortonic_url": TOPIC_MAP[topic_id].tensortonic_url or "https://www.tensortonic.com/problems",
        "questions": PREP_QUESTIONS,
        "guidance": guidance,
        "answers": json.loads(row["answers_json"]) if row else {},
        "pseudocode": row["pseudocode"] if row else "",
        "completed": bool(row["completed"]) if row else False,
    }


def save_problem_prep(
    conn: sqlite3.Connection,
    topic_id: str,
    answers: dict[str, str],
    pseudocode: str,
) -> dict[str, Any]:
    """Save learner problem decomposition and evaluate whether prep gate is satisfied."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")

    record_topic_open(conn, topic_id)
    answered_count = sum(1 for q in PREP_QUESTIONS[:9] if len(answers.get(q["id"], "").strip()) >= 3)
    has_pseudocode = len(pseudocode.strip()) >= 15
    completed = answered_count >= 6 and has_pseudocode

    now = utc_now_iso()
    title = TOPIC_MAP[topic_id].tensortonic_title or TOPIC_MAP[topic_id].title
    existing = conn.execute(
        "SELECT id FROM problem_preps WHERE topic_id = ?", (topic_id,)
    ).fetchone()
    if existing:
        conn.execute(
            """
            UPDATE problem_preps
            SET answers_json = ?, pseudocode = ?, completed = ?, updated_at = ?
            WHERE topic_id = ?
            """,
            (json.dumps(answers), pseudocode, 1 if completed else 0, now, topic_id),
        )
    else:
        conn.execute(
            """
            INSERT INTO problem_preps
            (topic_id, problem_title, answers_json, pseudocode, completed, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (topic_id, title, json.dumps(answers), pseudocode, 1 if completed else 0, now),
        )

    conn.execute(
        "UPDATE topic_progress SET prep_completed = ?, updated_at = ? WHERE topic_id = ?",
        (1 if completed else 0, now, topic_id),
    )
    mastery = _maybe_mark_mastered(conn, topic_id)

    result = get_problem_prep(conn, topic_id)
    result["answered_count"] = answered_count
    result["mastery"] = mastery
    return result
