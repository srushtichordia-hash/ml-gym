"""Prerequisite checking and non-trivial mastery gating for ML GYM."""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from app.curriculum_data import STAGE_MAP, STAGES, TOPIC_MAP, TOPICS
from app.db import utc_now_iso


def get_topic_progress_map(conn: sqlite3.Connection) -> dict[str, dict[str, Any]]:
    """Load raw progress rows keyed by topic_id."""
    rows = conn.execute("SELECT * FROM topic_progress").fetchall()
    result: dict[str, dict[str, Any]] = {}
    for row in rows:
        item = dict(row)
        item["steps_completed"] = json.loads(item.get("steps_completed_json") or "[]")
        result[item["topic_id"]] = item
    return result


def compute_topic_statuses(conn: sqlite3.Connection) -> dict[str, str]:
    """Compute effective status (locked | available | in_progress | mastered) for every topic."""
    progress_map = get_topic_progress_map(conn)
    statuses: dict[str, str] = {}

    for topic in TOPICS:
        prereqs_done = all(statuses.get(pid) == "mastered" for pid in topic.prerequisites)
        row = progress_map.get(topic.id)

        if not prereqs_done:
            statuses[topic.id] = "locked"
            continue

        if row and row.get("mastered_at"):
            statuses[topic.id] = "mastered"
        elif row and (
            row.get("opened_count", 0) > 0
            or len(row.get("steps_completed", [])) > 0
            or row.get("numerical_score", 0) > 0
            or row.get("intuition_score", 0) > 0
            or row.get("prep_completed", 0) == 1
        ):
            statuses[topic.id] = "in_progress"
        else:
            statuses[topic.id] = "available"

    return statuses


def evaluate_mastery_requirements(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Check whether all mastery gates for a topic are satisfied."""
    row = conn.execute(
        "SELECT * FROM topic_progress WHERE topic_id = ?", (topic_id,)
    ).fetchone()

    steps_completed = json.loads(row["steps_completed_json"]) if row else []
    intuition_steps_done = len(set(steps_completed)) >= 10
    numerical_passed = bool(row["numerical_passed"]) if row else False
    intuition_passed = bool(row["intuition_passed"]) if row else False
    prep_completed = bool(row["prep_completed"]) if row else False
    mastery_check_passed = bool(row["mastery_check_passed"]) if row else False

    linked_problem = conn.execute(
        """
        SELECT status FROM tensortonic_problems
        WHERE topic_id = ? AND status IN ('attempted', 'completed')
        LIMIT 1
        """,
        (topic_id,),
    ).fetchone()
    practice_verified = bool(linked_problem) or mastery_check_passed

    all_met = (
        intuition_steps_done
        and numerical_passed
        and intuition_passed
        and prep_completed
        and practice_verified
    )

    return {
        "intuition_steps_done": intuition_steps_done,
        "steps_completed_count": len(set(steps_completed)),
        "numerical_passed": numerical_passed,
        "intuition_passed": intuition_passed,
        "prep_completed": prep_completed,
        "practice_verified": practice_verified,
        "mastered": all_met,
    }


def record_topic_open(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Record that a learner opened a topic without ever auto-completing or unlocking dependents."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")

    statuses = compute_topic_statuses(conn)
    if statuses[topic_id] == "locked":
        missing = [
            TOPIC_MAP[p].title for p in TOPIC_MAP[topic_id].prerequisites if statuses.get(p) != "mastered"
        ]
        raise PermissionError(
            f"This topic is locked. Complete prerequisites first: {', '.join(missing)}"
        )

    now = utc_now_iso()
    existing = conn.execute(
        "SELECT * FROM topic_progress WHERE topic_id = ?", (topic_id,)
    ).fetchone()
    if existing:
        new_status = existing["status"] if existing["mastered_at"] else "in_progress"
        conn.execute(
            """
            UPDATE topic_progress
            SET opened_count = opened_count + 1,
                status = ?,
                last_studied_at = ?,
                updated_at = ?
            WHERE topic_id = ?
            """,
            (new_status, now, now, topic_id),
        )
    else:
        conn.execute(
            """
            INSERT INTO topic_progress
            (topic_id, status, opened_count, last_studied_at, updated_at)
            VALUES (?, 'in_progress', 1, ?, ?)
            """,
            (topic_id, now, now),
        )

    conn.execute(
        """
        UPDATE learner_settings
        SET active_stage_id = ?, active_topic_id = ?, updated_at = ?
        WHERE id = 1
        """,
        (TOPIC_MAP[topic_id].stage_id, topic_id, now),
    )

    return {"topic_id": topic_id, "status": compute_topic_statuses(conn)[topic_id]}


def build_curriculum_payload(conn: sqlite3.Connection) -> dict[str, Any]:
    """Return full 8-stage curriculum with live prerequisite and mastery status."""
    statuses = compute_topic_statuses(conn)
    progress_map = get_topic_progress_map(conn)

    stages_out = []
    for stage in STAGES:
        stage_topics = [t for t in TOPICS if t.stage_id == stage.id]
        topics_out = []
        mastered_count = 0
        for t in stage_topics:
            st = statuses[t.id]
            if st == "mastered":
                mastered_count += 1
            row = progress_map.get(t.id)
            topics_out.append(
                {
                    "id": t.id,
                    "stage_id": t.stage_id,
                    "order": t.order,
                    "title": t.title,
                    "short_goal": t.short_goal,
                    "prerequisites": list(t.prerequisites),
                    "prerequisite_titles": [TOPIC_MAP[p].title for p in t.prerequisites],
                    "learning_objectives": list(t.learning_objectives),
                    "authored": t.authored,
                    "status": st,
                    "steps_completed": row["steps_completed"] if row else [],
                    "numerical_passed": bool(row["numerical_passed"]) if row else False,
                    "intuition_passed": bool(row["intuition_passed"]) if row else False,
                    "prep_completed": bool(row["prep_completed"]) if row else False,
                    "tensortonic_title": t.tensortonic_title,
                    "tensortonic_url": t.tensortonic_url,
                    "visual_lab_id": t.visual_lab_id,
                }
            )

        stages_out.append(
            {
                "id": stage.id,
                "number": stage.number,
                "title": stage.title,
                "subtitle": stage.subtitle,
                "prerequisites": list(stage.prerequisites),
                "prerequisite_titles": [STAGE_MAP[p].title for p in stage.prerequisites],
                "learning_objectives": list(stage.learning_objectives),
                "mastery_requirement": stage.mastery_requirement,
                "mastered_count": mastered_count,
                "total_count": len(stage_topics),
                "topics": topics_out,
            }
        )

    return {"stages": stages_out}
