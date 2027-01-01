"""Lesson delivery, exercise grading, revision card seeding, and mastery gating."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Any

from app.curriculum_data import TOPIC_MAP
from app.db import utc_now_iso
from app.lessons import LESSONS_BY_ID
from app.services.mastery import compute_topic_statuses, evaluate_mastery_requirements, record_topic_open


def ensure_topic_revision_cards(conn: sqlite3.Connection, topic_id: str) -> None:
    """Seed FSRS revision cards for a topic when the learner starts studying it."""
    lesson = LESSONS_BY_ID.get(topic_id)
    if not lesson:
        return
    tomorrow = (datetime.now(timezone.utc).date() + timedelta(days=1)).isoformat()
    for seed in lesson.get("revision_seeds", []):
        existing = conn.execute(
            "SELECT id FROM revision_cards WHERE id = ?", (seed["id"],)
        ).fetchone()
        if not existing:
            conn.execute(
                """
                INSERT INTO revision_cards
                (id, topic_id, card_type, prompt, guidance, expected_points_json,
                 stability, difficulty, reps, lapses, interval_days, state, due_date)
                VALUES (?, ?, ?, ?, ?, '[]', 1.0, 5.0, 0, 0, 1, 'learning', ?)
                """,
                (
                    seed["id"],
                    topic_id,
                    seed["card_type"],
                    seed["prompt"],
                    seed["guidance"],
                    tomorrow,
                ),
            )


def get_lesson_detail(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Return full lesson payload plus current progress and mastery gate state."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")
    if topic_id not in LESSONS_BY_ID:
        raise ValueError(f"Lesson not yet authored for topic: {topic_id}")

    statuses = compute_topic_statuses(conn)
    if statuses[topic_id] == "locked":
        missing = [
            TOPIC_MAP[p].title for p in TOPIC_MAP[topic_id].prerequisites if statuses.get(p) != "mastered"
        ]
        raise PermissionError(
            f"This lesson is locked. Master these first: {', '.join(missing)}"
        )

    record_topic_open(conn, topic_id)
    ensure_topic_revision_cards(conn, topic_id)

    topic = TOPIC_MAP[topic_id]
    lesson = LESSONS_BY_ID[topic_id]
    row = conn.execute(
        "SELECT * FROM topic_progress WHERE topic_id = ?", (topic_id,)
    ).fetchone()
    mastery = evaluate_mastery_requirements(conn, topic_id)

    return {
        "topic": {
            "id": topic.id,
            "stage_id": topic.stage_id,
            "title": topic.title,
            "short_goal": topic.short_goal,
            "learning_objectives": list(topic.learning_objectives),
            "tensortonic_title": topic.tensortonic_title,
            "tensortonic_url": topic.tensortonic_url,
            "visual_lab_id": topic.visual_lab_id,
            "status": compute_topic_statuses(conn)[topic_id],
        },
        "lesson": lesson,
        "progress": {
            "steps_completed": json.loads(row["steps_completed_json"]) if row else [],
            "numerical_score": row["numerical_score"] if row else 0,
            "numerical_total": row["numerical_total"] if row else len(lesson["numerical_exercises"]),
            "numerical_passed": bool(row["numerical_passed"]) if row else False,
            "intuition_score": row["intuition_score"] if row else 0,
            "intuition_total": row["intuition_total"] if row else len(lesson["intuition_questions"]),
            "intuition_passed": bool(row["intuition_passed"]) if row else False,
            "prep_completed": bool(row["prep_completed"]) if row else False,
            "confidence_rating": row["confidence_rating"] if row else 0,
            "mastery": mastery,
        },
    }


def _maybe_mark_mastered(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Mark mastered_at if and only if all mastery requirements pass."""
    mastery = evaluate_mastery_requirements(conn, topic_id)
    now = utc_now_iso()
    if mastery["mastered"]:
        conn.execute(
            """
            UPDATE topic_progress
            SET status = 'mastered',
                mastered_at = COALESCE(mastered_at, ?),
                updated_at = ?
            WHERE topic_id = ?
            """,
            (now, now, topic_id),
        )
    return mastery


def mark_lesson_step_completed(
    conn: sqlite3.Connection, topic_id: str, step_number: int
) -> dict[str, Any]:
    """Mark an Intuition Engine step (1..10) as completed."""
    if topic_id not in LESSONS_BY_ID:
        raise ValueError(f"Unknown lesson: {topic_id}")
    if step_number < 1 or step_number > 10:
        raise ValueError("step_number must be between 1 and 10")

    record_topic_open(conn, topic_id)
    row = conn.execute(
        "SELECT steps_completed_json FROM topic_progress WHERE topic_id = ?", (topic_id,)
    ).fetchone()
    steps = set(json.loads(row["steps_completed_json"]) if row else [])
    steps.add(step_number)
    now = utc_now_iso()
    conn.execute(
        "UPDATE topic_progress SET steps_completed_json = ?, updated_at = ? WHERE topic_id = ?",
        (json.dumps(sorted(steps)), now, topic_id),
    )
    mastery = _maybe_mark_mastered(conn, topic_id)
    return {"steps_completed": sorted(steps), "mastery": mastery}


def grade_numerical_exercises(
    conn: sqlite3.Connection, topic_id: str, answers: dict[str, float]
) -> dict[str, Any]:
    """Grade numerical exercises with tolerance and clear step-by-step explanations."""
    if topic_id not in LESSONS_BY_ID:
        raise ValueError(f"Unknown lesson: {topic_id}")

    record_topic_open(conn, topic_id)
    exercises = LESSONS_BY_ID[topic_id]["numerical_exercises"]
    results = []
    score = 0
    for ex in exercises:
        ex_id = ex["id"]
        submitted = answers.get(ex_id)
        is_correct = (
            submitted is not None
            and abs(float(submitted) - float(ex["expected"])) <= float(ex.get("tolerance", 0.02))
        )
        if is_correct:
            score += 1
        results.append(
            {
                "id": ex_id,
                "correct": is_correct,
                "expected": ex["expected"],
                "explanation": ex["explanation"],
            }
        )

    passed = score == len(exercises) and len(exercises) > 0
    now = utc_now_iso()
    conn.execute(
        """
        UPDATE topic_progress
        SET numerical_score = ?, numerical_total = ?, numerical_passed = ?, updated_at = ?
        WHERE topic_id = ?
        """,
        (score, len(exercises), 1 if passed else 0, now, topic_id),
    )
    mastery = _maybe_mark_mastered(conn, topic_id)
    return {
        "score": score,
        "total": len(exercises),
        "passed": passed,
        "results": results,
        "mastery": mastery,
    }


def grade_intuition_questions(
    conn: sqlite3.Connection, topic_id: str, answers: dict[str, int]
) -> dict[str, Any]:
    """Grade intuition multiple-choice checks."""
    if topic_id not in LESSONS_BY_ID:
        raise ValueError(f"Unknown lesson: {topic_id}")

    record_topic_open(conn, topic_id)
    questions = LESSONS_BY_ID[topic_id]["intuition_questions"]
    results = []
    score = 0
    for q in questions:
        qid = q["id"]
        submitted = answers.get(qid)
        is_correct = submitted is not None and int(submitted) == int(q["correct_index"])
        if is_correct:
            score += 1
        results.append(
            {
                "id": qid,
                "correct": is_correct,
                "correct_index": q["correct_index"],
                "explanation": q["explanation"],
            }
        )

    passed = score == len(questions) and len(questions) > 0
    now = utc_now_iso()
    conn.execute(
        """
        UPDATE topic_progress
        SET intuition_score = ?, intuition_total = ?, intuition_passed = ?, updated_at = ?
        WHERE topic_id = ?
        """,
        (score, len(questions), 1 if passed else 0, now, topic_id),
    )
    mastery = _maybe_mark_mastered(conn, topic_id)
    return {
        "score": score,
        "total": len(questions),
        "passed": passed,
        "results": results,
        "mastery": mastery,
    }


def complete_mastery_check(
    conn: sqlite3.Connection,
    topic_id: str,
    confidence_rating: int,
    own_words_summary: str,
) -> dict[str, Any]:
    """Record learner confidence and own-words summary, then evaluate topic mastery."""
    if topic_id not in LESSONS_BY_ID:
        raise ValueError(f"Unknown lesson: {topic_id}")
    if len(own_words_summary.strip()) < 15:
        raise ValueError("Please write at least one short sentence in your own words (15+ characters).")

    record_topic_open(conn, topic_id)
    ensure_topic_revision_cards(conn, topic_id)
    now = utc_now_iso()
    conn.execute(
        """
        UPDATE topic_progress
        SET confidence_rating = ?, mastery_check_passed = 1, updated_at = ?
        WHERE topic_id = ?
        """,
        (confidence_rating, now, topic_id),
    )

    # Low confidence schedules revision cards immediately for today
    if confidence_rating <= 2:
        today = datetime.now(timezone.utc).date().isoformat()
        conn.execute(
            "UPDATE revision_cards SET due_date = ? WHERE topic_id = ?",
            (today, topic_id),
        )

    mastery = _maybe_mark_mastered(conn, topic_id)
    return {
        "confidence_rating": confidence_rating,
        "mastery": mastery,
        "status": compute_topic_statuses(conn)[topic_id],
    }
