"""Daily learning planner for ML GYM (default 90-minute structured session)."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from typing import Any

from app.db import utc_now_iso

BASE_BLOCKS = [
    {
        "id": "concept",
        "title": "Concept understanding",
        "description": "Read the simple explanation, analogy, and visual flow.",
        "default_minutes": 20,
        "route": "learn",
    },
    {
        "id": "math",
        "title": "Mathematical examples",
        "description": "Work through small numbers and do a step-by-step dry run.",
        "default_minutes": 15,
        "route": "visual-lab",
    },
    {
        "id": "decomposition",
        "title": "Problem decomposition",
        "description": "Answer the 10 guiding questions and write clean pseudocode.",
        "default_minutes": 15,
        "route": "prep",
    },
    {
        "id": "tensortonic",
        "title": "TensorTonic implementation practice",
        "description": "Open TensorTonic in a new tab, code from scratch, and log your attempt.",
        "default_minutes": 30,
        "route": "tracker",
    },
    {
        "id": "revision",
        "title": "Recall and revision",
        "description": "Review due recall questions and explain one concept in your own words.",
        "default_minutes": 10,
        "route": "revision",
    },
]


def allocate_study_blocks(target_minutes: int) -> list[dict[str, Any]]:
    """Scale the 5 learning blocks cleanly to match the learner's available time."""
    clamped = max(20, min(240, int(target_minutes)))
    ratio = clamped / 90.0
    blocks = []
    allocated = 0
    for idx, block in enumerate(BASE_BLOCKS):
        if idx < len(BASE_BLOCKS) - 1:
            mins = max(5, round(block["default_minutes"] * ratio))
            allocated += mins
        else:
            mins = max(5, clamped - allocated)
        blocks.append(
            {
                "id": block["id"],
                "title": block["title"],
                "description": block["description"],
                "minutes": mins,
                "route": block["route"],
            }
        )
    return blocks


def get_or_create_today_plan(conn: sqlite3.Connection) -> dict[str, Any]:
    """Return today's study plan and real completed-block state."""
    today = datetime.now(timezone.utc).date().isoformat()
    settings = conn.execute("SELECT daily_target_minutes FROM learner_settings WHERE id = 1").fetchone()
    target_minutes = int(settings["daily_target_minutes"]) if settings else 90

    row = conn.execute("SELECT * FROM study_logs WHERE study_date = ?", (today,)).fetchone()
    if not row:
        now = utc_now_iso()
        conn.execute(
            """
            INSERT INTO study_logs (study_date, target_minutes, completed_blocks_json, minutes_logged, updated_at)
            VALUES (?, ?, '[]', 0, ?)
            """,
            (today, target_minutes, now),
        )
        completed_blocks: list[str] = []
        minutes_logged = 0
    else:
        completed_blocks = json.loads(row["completed_blocks_json"] or "[]")
        minutes_logged = int(row["minutes_logged"])

    blocks = allocate_study_blocks(target_minutes)
    for b in blocks:
        b["completed"] = b["id"] in completed_blocks

    return {
        "study_date": today,
        "target_minutes": target_minutes,
        "minutes_logged": minutes_logged,
        "blocks": blocks,
    }


def toggle_study_block(conn: sqlite3.Connection, block_id: str, completed: bool) -> dict[str, Any]:
    """Mark a daily plan block complete/incomplete and update real minutes_logged."""
    valid_ids = {b["id"] for b in BASE_BLOCKS}
    if block_id not in valid_ids:
        raise ValueError(f"Invalid study block id: {block_id}")

    plan = get_or_create_today_plan(conn)
    completed_set = {b["id"] for b in plan["blocks"] if b["completed"]}
    if completed:
        completed_set.add(block_id)
    else:
        completed_set.discard(block_id)

    total_minutes = sum(b["minutes"] for b in plan["blocks"] if b["id"] in completed_set)
    now = utc_now_iso()
    conn.execute(
        """
        UPDATE study_logs
        SET completed_blocks_json = ?, minutes_logged = ?, target_minutes = ?, updated_at = ?
        WHERE study_date = ?
        """,
        (json.dumps(sorted(completed_set)), total_minutes, plan["target_minutes"], now, plan["study_date"]),
    )
    return get_or_create_today_plan(conn)
