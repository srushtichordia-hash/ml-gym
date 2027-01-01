"""Problem-Solving Intuition Builder persistence and validation."""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from app.curriculum_data import TOPIC_MAP
from app.db import utc_now_iso
from app.lessons import LESSONS_BY_ID
from app.services.lessons import _maybe_mark_mastered
from app.services.library import get_problem_by_slug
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


def get_problem_prep(
    conn: sqlite3.Connection, topic_id: str, problem_slug: str = ""
) -> dict[str, Any]:
    """Load saved 10-step problem prep for a specific TensorTonic problem or curriculum topic."""
    catalog_item = get_problem_by_slug(problem_slug) if problem_slug else None
    if problem_slug and not catalog_item:
        raise ValueError(f"Unknown TensorTonic problem: {problem_slug}")

    resolved_topic_id = catalog_item["topic_id"] if catalog_item else topic_id
    if resolved_topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {resolved_topic_id}")

    row = conn.execute(
        "SELECT * FROM problem_preps WHERE topic_id = ? AND problem_slug = ?",
        (resolved_topic_id, problem_slug),
    ).fetchone()

    if catalog_item:
        blueprint = catalog_item["prep_blueprint"]
        questions = blueprint.get("questions", PREP_QUESTIONS)
        guidance = {
            "problem_name": catalog_item["title"],
            "problem_slug": catalog_item["slug"],
            "short_description": catalog_item["short_description"],
            "tiny_example": blueprint.get("tiny_example_hint", ""),
            "edge_cases": blueprint.get("edge_cases_hint", []),
            "io_hint": blueprint.get("io_hint", ""),
            "math_focus": blueprint.get("math_focus", ""),
            "pseudocode_outline": blueprint.get("pseudocode_outline", []),
            "difficulty": catalog_item["difficulty"],
            "availability": catalog_item["availability"],
            "base_category": catalog_item["base_category"],
            "stage_title": catalog_item["stage_title"],
            "prerequisites": catalog_item.get("prerequisites", []),
            "learning_order": catalog_item["learning_order"],
        }
        tensortonic_url = catalog_item["url"]
    else:
        lesson = LESSONS_BY_ID.get(resolved_topic_id)
        questions = PREP_QUESTIONS
        guidance = (
            lesson["prep_guidance"]
            if lesson
            else {
                "problem_name": TOPIC_MAP[resolved_topic_id].tensortonic_title
                or TOPIC_MAP[resolved_topic_id].title,
                "tiny_example": "Pick a 2-number example and trace it by hand.",
                "edge_cases": ["Empty input", "Shape mismatch", "Zero division"],
            }
        )
        tensortonic_url = (
            TOPIC_MAP[resolved_topic_id].tensortonic_url
            or "https://www.tensortonic.com/problems"
        )

    return {
        "topic_id": resolved_topic_id,
        "topic_title": TOPIC_MAP[resolved_topic_id].title,
        "problem_slug": problem_slug,
        "tensortonic_url": tensortonic_url,
        "questions": questions,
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
    problem_slug: str = "",
) -> dict[str, Any]:
    """Save learner problem decomposition and evaluate whether prep gate is satisfied."""
    catalog_item = get_problem_by_slug(problem_slug) if problem_slug else None
    if problem_slug and not catalog_item:
        raise ValueError(f"Unknown TensorTonic problem: {problem_slug}")

    resolved_topic_id = catalog_item["topic_id"] if catalog_item else topic_id
    if resolved_topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {resolved_topic_id}")

    try:
        record_topic_open(conn, resolved_topic_id)
    except PermissionError:
        pass

    answered_count = sum(1 for q in PREP_QUESTIONS[:9] if len(answers.get(q["id"], "").strip()) >= 3)
    has_pseudocode = len(pseudocode.strip()) >= 15
    completed = answered_count >= 6 and has_pseudocode

    now = utc_now_iso()
    title = (
        catalog_item["title"]
        if catalog_item
        else (TOPIC_MAP[resolved_topic_id].tensortonic_title or TOPIC_MAP[resolved_topic_id].title)
    )
    existing = conn.execute(
        "SELECT id FROM problem_preps WHERE topic_id = ? AND problem_slug = ?",
        (resolved_topic_id, problem_slug),
    ).fetchone()
    if existing:
        conn.execute(
            """
            UPDATE problem_preps
            SET problem_title = ?, answers_json = ?, pseudocode = ?, completed = ?, updated_at = ?
            WHERE topic_id = ? AND problem_slug = ?
            """,
            (title, json.dumps(answers), pseudocode, 1 if completed else 0, now, resolved_topic_id, problem_slug),
        )
    else:
        conn.execute(
            """
            INSERT INTO problem_preps
            (topic_id, problem_slug, problem_title, answers_json, pseudocode, completed, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (resolved_topic_id, problem_slug, title, json.dumps(answers), pseudocode, 1 if completed else 0, now),
        )

    any_done = conn.execute(
        "SELECT 1 FROM problem_preps WHERE topic_id = ? AND completed = 1 LIMIT 1",
        (resolved_topic_id,),
    ).fetchone()
    conn.execute(
        "UPDATE topic_progress SET prep_completed = ?, updated_at = ? WHERE topic_id = ?",
        (1 if any_done else 0, now, resolved_topic_id),
    )
    mastery = _maybe_mark_mastered(conn, resolved_topic_id)

    result = get_problem_prep(conn, resolved_topic_id, problem_slug=problem_slug)
    result["answered_count"] = answered_count
    result["mastery"] = mastery
    return result
