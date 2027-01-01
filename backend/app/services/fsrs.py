"""FSRS-inspired adaptive spaced repetition scheduler for ML GYM."""

from __future__ import annotations

import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Any

from app.curriculum_data import TOPIC_MAP
from app.db import utc_now_iso

CANONICAL_INTERVALS = [1, 3, 7, 14, 30]


def compute_next_schedule(
    current_interval: int,
    stability: float,
    difficulty: float,
    reps: int,
    lapses: int,
    rating: str,
) -> dict[str, Any]:
    """Compute next FSRS-inspired interval (1d -> 3d -> 7d -> 14d -> 30d+), stability, and difficulty."""
    if rating not in ("again", "hard", "good", "easy"):
        raise ValueError(f"Invalid rating: {rating}")

    if rating == "again":
        next_interval = 1
        next_stability = max(0.5, round(stability * 0.5, 2))
        next_difficulty = min(10.0, round(difficulty + 1.2, 2))
        return {
            "interval_days": next_interval,
            "stability": next_stability,
            "difficulty": next_difficulty,
            "reps": reps + 1,
            "lapses": lapses + 1,
            "state": "relearning",
        }

    if rating == "hard":
        if current_interval <= 1:
            next_interval = 1
        elif current_interval < 3:
            next_interval = 3
        else:
            next_interval = max(3, round(current_interval * 1.2))
        next_stability = round(max(1.0, stability * 1.15), 2)
        next_difficulty = min(10.0, round(difficulty + 0.4, 2))
    elif rating == "good":
        next_step = next((d for d in CANONICAL_INTERVALS if d > current_interval), None)
        next_interval = next_step if next_step is not None else round(current_interval * 1.8)
        next_stability = round(max(1.5, stability * 1.8), 2)
        next_difficulty = max(1.0, round(difficulty - 0.15, 2))
    else:  # easy
        if current_interval < 3:
            next_interval = 3
        elif current_interval < 7:
            next_interval = 7
        elif current_interval < 14:
            next_interval = 14
        elif current_interval < 30:
            next_interval = 30
        else:
            next_interval = round(current_interval * 2.2)
        next_stability = round(max(2.5, stability * 2.3), 2)
        next_difficulty = max(1.0, round(difficulty - 0.5, 2))

    return {
        "interval_days": next_interval,
        "stability": next_stability,
        "difficulty": next_difficulty,
        "reps": reps + 1,
        "lapses": lapses,
        "state": "review",
    }


def get_revision_queue(conn: sqlite3.Connection) -> dict[str, Any]:
    """Return cards due today and all scheduled cards with interval previews."""
    today = datetime.now(timezone.utc).date().isoformat()
    rows = conn.execute("SELECT * FROM revision_cards ORDER BY due_date ASC").fetchall()

    all_cards = []
    due_cards = []
    for row in rows:
        item = dict(row)
        topic = TOPIC_MAP.get(item["topic_id"])
        item["topic_title"] = topic.title if topic else item["topic_id"]
        item["previews"] = {
            r: compute_next_schedule(
                item["interval_days"],
                item["stability"],
                item["difficulty"],
                item["reps"],
                item["lapses"],
                r,
            )["interval_days"]
            for r in ("again", "hard", "good", "easy")
        }
        all_cards.append(item)
        if item["due_date"] <= today:
            due_cards.append(item)

    return {
        "today": today,
        "due_count": len(due_cards),
        "total_count": len(all_cards),
        "due_cards": due_cards,
        "all_cards": all_cards,
    }


def review_revision_card(
    conn: sqlite3.Connection,
    card_id: str,
    rating: str,
    learner_answer: str = "",
) -> dict[str, Any]:
    """Record a card review and update its next due date."""
    row = conn.execute("SELECT * FROM revision_cards WHERE id = ?", (card_id,)).fetchone()
    if not row:
        raise ValueError(f"Revision card {card_id} not found")

    schedule = compute_next_schedule(
        row["interval_days"],
        row["stability"],
        row["difficulty"],
        row["reps"],
        row["lapses"],
        rating,
    )
    now = utc_now_iso()
    next_due = (
        datetime.now(timezone.utc).date() + timedelta(days=schedule["interval_days"])
    ).isoformat()

    conn.execute(
        """
        UPDATE revision_cards
        SET interval_days = ?, stability = ?, difficulty = ?, reps = ?,
            lapses = ?, state = ?, due_date = ?, last_reviewed_at = ?
        WHERE id = ?
        """,
        (
            schedule["interval_days"],
            schedule["stability"],
            schedule["difficulty"],
            schedule["reps"],
            schedule["lapses"],
            schedule["state"],
            next_due,
            now,
            card_id,
        ),
    )
    conn.execute(
        """
        INSERT INTO revision_history (card_id, rating, learner_answer, interval_after_days, reviewed_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (card_id, rating, learner_answer, schedule["interval_days"], now),
    )

    updated = dict(conn.execute("SELECT * FROM revision_cards WHERE id = ?", (card_id,)).fetchone())
    topic = TOPIC_MAP.get(updated["topic_id"])
    updated["topic_title"] = topic.title if topic else updated["topic_id"]
    return updated


def create_custom_revision_card(
    conn: sqlite3.Connection,
    topic_id: str,
    card_type: str,
    prompt: str,
    guidance: str,
) -> dict[str, Any]:
    """Create a custom recall, numerical, explain, or mistake card due today."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")
    if card_type not in ("recall", "numerical", "explain", "mistake"):
        raise ValueError("Invalid card_type")

    today = datetime.now(timezone.utc).date().isoformat()
    card_id = f"custom-{topic_id}-{int(datetime.now(timezone.utc).timestamp() * 1000)}"
    conn.execute(
        """
        INSERT INTO revision_cards
        (id, topic_id, card_type, prompt, guidance, expected_points_json,
         stability, difficulty, reps, lapses, interval_days, state, due_date)
        VALUES (?, ?, ?, ?, ?, '[]', 1.0, 5.0, 0, 0, 1, 'learning', ?)
        """,
        (card_id, topic_id, card_type, prompt.strip(), guidance.strip(), today),
    )
    row = dict(conn.execute("SELECT * FROM revision_cards WHERE id = ?", (card_id,)).fetchone())
    row["topic_title"] = TOPIC_MAP[topic_id].title
    return row
