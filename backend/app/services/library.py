"""Complete TensorTonic problem library loader, query engine, and progress bridge."""

from __future__ import annotations

import json
import sqlite3
from collections import Counter
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any

from app.curriculum_data import STAGES, TOPIC_MAP, TOPICS
from app.db import utc_now_iso
from app.services.tracker import update_tracked_problem

CATALOG_PATH = Path(__file__).resolve().parent.parent.parent / "data" / "tensortonic_library.json"
DIFFICULTY_RANK = {"Easy": 1, "Medium": 2, "Hard": 3}


@lru_cache(maxsize=1)
def get_catalog() -> tuple[dict[str, Any], ...]:
    """Load the immutable structured TensorTonic library from seed JSON."""
    if not CATALOG_PATH.exists():
        return ()
    raw = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    return tuple(raw)


def reload_catalog() -> tuple[dict[str, Any], ...]:
    """Clear cache and reload library catalog (useful after catalog updates or tests)."""
    get_catalog.cache_clear()
    return get_catalog()


def get_problem_by_slug(slug: str) -> dict[str, Any] | None:
    """Return a single catalog entry by exact TensorTonic slug."""
    for item in get_catalog():
        if item["slug"] == slug:
            return item
    return None


def _load_user_problem_map(
    conn: sqlite3.Connection,
) -> tuple[dict[str, dict[str, Any]], dict[tuple[str, str], dict[str, Any]], set[str]]:
    """Index user practice rows and completed problem-specific preps."""
    rows = conn.execute("SELECT * FROM tensortonic_problems ORDER BY id ASC").fetchall()
    by_slug: dict[str, dict[str, Any]] = {}
    by_topic_title: dict[tuple[str, str], dict[str, Any]] = {}

    for r in rows:
        item = dict(r)
        pslug = (item.get("problem_slug") or "").strip()
        if pslug:
            by_slug[pslug] = item
        by_topic_title[(item["topic_id"], item["title"].strip().lower())] = item

    prep_rows = conn.execute(
        "SELECT problem_slug FROM problem_preps WHERE problem_slug != '' AND completed = 1"
    ).fetchall()
    completed_preps = {r["problem_slug"] for r in prep_rows}
    return by_slug, by_topic_title, completed_preps


def _merge_user_state(
    catalog_item: dict[str, Any],
    by_slug: dict[str, dict[str, Any]],
    by_topic_title: dict[tuple[str, str], dict[str, Any]],
    completed_preps: set[str],
) -> dict[str, Any]:
    """Combine read-only catalog metadata with learner-specific tracker progress."""
    tracked = by_slug.get(catalog_item["slug"]) or by_topic_title.get(
        (catalog_item["topic_id"], catalog_item["title"].strip().lower())
    )
    status = tracked["status"] if tracked else "not_started"
    return {
        "tensortonic_number": catalog_item["tensortonic_number"],
        "slug": catalog_item["slug"],
        "title": catalog_item["title"],
        "url": catalog_item["url"],
        "difficulty": catalog_item["difficulty"],
        "difficulty_rating": catalog_item["difficulty_rating"],
        "category": catalog_item["category"],
        "base_category": catalog_item["base_category"],
        "is_premium": catalog_item["is_premium"],
        "availability": catalog_item["availability"],
        "stage_id": catalog_item["stage_id"],
        "stage_number": catalog_item["stage_number"],
        "stage_title": catalog_item["stage_title"],
        "topic_id": catalog_item["topic_id"],
        "topic_title": catalog_item["topic_title"],
        "related_topic_ids": catalog_item.get("related_topic_ids", []),
        "prerequisites": catalog_item.get("prerequisites", []),
        "short_description": catalog_item["short_description"],
        "learning_order": catalog_item["learning_order"],
        "link_verified": catalog_item.get("link_verified"),
        "http_status": catalog_item.get("http_status"),
        "tracker_id": tracked["id"] if tracked else None,
        "status": status,
        "attempts": tracked["attempts"] if tracked else 0,
        "used_hints": bool(tracked["used_hints"]) if tracked else False,
        "used_solution": bool(tracked["used_solution"]) if tracked else False,
        "independently_reconstructed": (
            bool(tracked["independently_reconstructed"]) if tracked else False
        ),
        "learner_difficulty_rating": (
            tracked["difficulty_rating"] if tracked else catalog_item["difficulty_rating"]
        ),
        "notes": tracked["notes"] if tracked else "",
        "assigned_date": tracked["assigned_date"] if tracked else None,
        "prep_completed": catalog_item["slug"] in completed_preps,
    }


def query_library(
    conn: sqlite3.Connection,
    q: str | None = None,
    stage_id: str | None = None,
    topic_id: str | None = None,
    difficulty: str | None = None,
    availability: str | None = None,
    status: str | None = None,
    sort: str = "learning_order",
    offset: int = 0,
    limit: int = 100,
) -> dict[str, Any]:
    """Filter, search, sort, and paginate all TensorTonic problems with Stage->Topic counts."""
    catalog = get_catalog()
    by_slug, by_topic_title, completed_preps = _load_user_problem_map(conn)

    stage_counts: Counter[str] = Counter()
    primary_topic_counts: Counter[str] = Counter()
    topic_with_related_counts: Counter[str] = Counter()
    difficulty_counts: Counter[str] = Counter()
    availability_counts: Counter[str] = Counter()
    status_counts: Counter[str] = Counter()
    verified_count = 0
    unverified_count = 0

    merged_all: list[dict[str, Any]] = []
    for item in catalog:
        merged = _merge_user_state(item, by_slug, by_topic_title, completed_preps)
        merged_all.append(merged)
        stage_counts[merged["stage_id"]] += 1
        primary_topic_counts[merged["topic_id"]] += 1
        topic_with_related_counts[merged["topic_id"]] += 1
        for rel in merged["related_topic_ids"]:
            if rel != merged["topic_id"]:
                topic_with_related_counts[rel] += 1
        difficulty_counts[merged["difficulty"]] += 1
        availability_counts[merged["availability"]] += 1
        status_counts[merged["status"]] += 1
        if merged.get("link_verified") is True:
            verified_count += 1
        else:
            unverified_count += 1

    q_norm = (q or "").strip().lower()
    filtered: list[dict[str, Any]] = []
    for m in merged_all:
        if stage_id and m["stage_id"] != stage_id:
            continue
        if topic_id and m["topic_id"] != topic_id and topic_id not in m["related_topic_ids"]:
            continue
        if difficulty and m["difficulty"].lower() != difficulty.strip().lower():
            continue
        if availability and m["availability"] != availability:
            continue
        if status and m["status"] != status:
            continue
        if q_norm:
            haystack = " ".join(
                [
                    str(m["tensortonic_number"]),
                    m["slug"],
                    m["title"].lower(),
                    m["base_category"].lower(),
                    m["topic_title"].lower(),
                    m["stage_title"].lower(),
                    m["short_description"].lower(),
                ]
            )
            if q_norm not in haystack:
                continue
        filtered.append(m)

    if sort == "number":
        filtered.sort(key=lambda x: x["tensortonic_number"])
    elif sort == "difficulty":
        filtered.sort(
            key=lambda x: (DIFFICULTY_RANK.get(x["difficulty"], 2), x["learning_order"])
        )
    else:
        filtered.sort(key=lambda x: x["learning_order"])

    safe_offset = max(0, offset)
    safe_limit = max(1, min(limit, 1000))
    page_items = filtered[safe_offset : safe_offset + safe_limit]

    stage_tree = []
    for s in STAGES:
        topics_in_stage = [
            {
                "id": t.id,
                "title": t.title,
                "order": t.order,
                "primary_count": primary_topic_counts.get(t.id, 0),
                "total_count": topic_with_related_counts.get(t.id, 0),
            }
            for t in TOPICS
            if t.stage_id == s.id and topic_with_related_counts.get(t.id, 0) > 0
        ]
        stage_tree.append(
            {
                "id": s.id,
                "number": s.number,
                "title": s.title,
                "count": stage_counts.get(s.id, 0),
                "topics": topics_in_stage,
            }
        )

    return {
        "total_catalog": len(catalog),
        "filtered_total": len(filtered),
        "offset": safe_offset,
        "limit": safe_limit,
        "stage_counts": dict(sorted(stage_counts.items())),
        "availability_counts": dict(availability_counts),
        "difficulty_counts": dict(difficulty_counts),
        "status_counts": dict(status_counts),
        "verified_link_counts": {
            "verified": verified_count,
            "unverified": unverified_count,
        },
        "stages": stage_tree,
        "problems": page_items,
    }


def log_library_problem_progress(
    conn: sqlite3.Connection, slug: str, updates: dict[str, Any]
) -> dict[str, Any]:
    """Upsert learner attempt/completion/notes on any catalog problem by slug."""
    catalog_item = get_problem_by_slug(slug)
    if not catalog_item:
        raise ValueError(f"Unknown TensorTonic problem slug: {slug}")

    existing = conn.execute(
        "SELECT * FROM tensortonic_problems WHERE problem_slug = ?", (slug,)
    ).fetchone()
    if not existing:
        existing = conn.execute(
            "SELECT * FROM tensortonic_problems WHERE topic_id = ? AND lower(title) = ?",
            (catalog_item["topic_id"], catalog_item["title"].strip().lower()),
        ).fetchone()

    now = utc_now_iso()
    if existing:
        problem_id = existing["id"]
        if not existing["problem_slug"]:
            conn.execute(
                "UPDATE tensortonic_problems SET problem_slug = ?, url = ? WHERE id = ?",
                (slug, catalog_item["url"], problem_id),
            )
    else:
        today = (
            datetime.now(timezone.utc).date().isoformat()
            if updates.get("assign_today")
            else None
        )
        cur = conn.execute(
            """
            INSERT INTO tensortonic_problems
            (topic_id, problem_slug, title, url, status, attempts, used_hints, used_solution,
             independently_reconstructed, difficulty_rating, notes, assigned_date, is_curated, updated_at)
            VALUES (?, ?, ?, ?, 'not_started', 0, 0, 0, 0, ?, '', ?, 1, ?)
            """,
            (
                catalog_item["topic_id"],
                slug,
                catalog_item["title"],
                catalog_item["url"],
                catalog_item["difficulty_rating"],
                today,
                now,
            ),
        )
        problem_id = cur.lastrowid

    clean_updates = dict(updates)
    if "assign_today" in clean_updates:
        assign_flag = clean_updates.pop("assign_today")
        clean_updates["assigned_date"] = (
            datetime.now(timezone.utc).date().isoformat() if assign_flag else None
        )

    update_tracked_problem(conn, problem_id, clean_updates)

    by_slug, by_topic_title, completed_preps = _load_user_problem_map(conn)
    return _merge_user_state(catalog_item, by_slug, by_topic_title, completed_preps)
