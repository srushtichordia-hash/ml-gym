"""FastAPI entry point for ML GYM."""

from __future__ import annotations

import json
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.curriculum_data import STAGE_MAP, TOPIC_MAP, TOPICS
from app.db import get_conn, init_db, utc_now_iso
from app.models import (
    IntuitionSubmitRequest,
    MasteryCheckRequest,
    NumericalSubmitRequest,
    SettingsUpdate,
    StepCompleteRequest,
    ToggleBlockRequest,
)
from app.services.lessons import (
    complete_mastery_check,
    get_lesson_detail,
    grade_intuition_questions,
    grade_numerical_exercises,
    mark_lesson_step_completed,
)
from app.services.mastery import build_curriculum_payload, compute_topic_statuses, record_topic_open
from app.services.planner import get_or_create_today_plan, toggle_study_block


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="ML GYM API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Simple health endpoint."""
    return {"status": "ok", "service": "ml-gym"}


def _compute_daily_streak(conn) -> int:
    """Count consecutive days ending today or yesterday with logged study minutes."""
    rows = conn.execute(
        "SELECT study_date, minutes_logged FROM study_logs WHERE minutes_logged > 0 ORDER BY study_date DESC"
    ).fetchall()
    logged_dates = {r["study_date"] for r in rows}
    if not logged_dates:
        return 0

    today = datetime.now(timezone.utc).date()
    cursor = today if today.isoformat() in logged_dates else today - timedelta(days=1)
    streak = 0
    while cursor.isoformat() in logged_dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


@app.get("/api/dashboard")
def get_dashboard() -> dict[str, Any]:
    """Return real, database-backed dashboard metrics and today's learning state."""
    with get_conn() as conn:
        settings = dict(conn.execute("SELECT * FROM learner_settings WHERE id = 1").fetchone())
        statuses = compute_topic_statuses(conn)
        active_topic = TOPIC_MAP.get(settings["active_topic_id"], TOPICS[0])
        active_stage = STAGE_MAP.get(active_topic.stage_id, STAGE_MAP["stage-1"])

        # Assigned TensorTonic problem for today (or linked to active topic)
        assigned_row = conn.execute(
            """
            SELECT * FROM tensortonic_problems
            WHERE topic_id = ? OR assigned_date = ?
            ORDER BY CASE WHEN topic_id = ? THEN 0 ELSE 1 END, id ASC
            LIMIT 1
            """,
            (
                active_topic.id,
                datetime.now(timezone.utc).date().isoformat(),
                active_topic.id,
            ),
        ).fetchone()

        topics_completed = sum(1 for st in statuses.values() if st == "mastered")

        today_iso = datetime.now(timezone.utc).date().isoformat()
        due_revision_rows = conn.execute(
            """
            SELECT id, topic_id, card_type, prompt, due_date, interval_days
            FROM revision_cards
            WHERE due_date <= ?
            ORDER BY due_date ASC
            LIMIT 10
            """,
            (today_iso,),
        ).fetchall()

        low_confidence_rows = conn.execute(
            "SELECT topic_id FROM topic_progress WHERE confidence_rating IN (1, 2)"
        ).fetchall()
        revision_topic_ids = {r["topic_id"] for r in due_revision_rows} | {
            r["topic_id"] for r in low_confidence_rows
        }

        problem_rows = conn.execute(
            "SELECT status, used_hints, used_solution, independently_reconstructed FROM tensortonic_problems"
        ).fetchall()
        problems_attempted = sum(1 for r in problem_rows if r["status"] in ("attempted", "completed"))
        independently_solved = sum(
            1
            for r in problem_rows
            if r["status"] == "completed"
            and (r["independently_reconstructed"] == 1 or (r["used_hints"] == 0 and r["used_solution"] == 0))
        )
        solved_with_assistance = sum(
            1
            for r in problem_rows
            if r["status"] == "completed"
            and r["independently_reconstructed"] == 0
            and (r["used_hints"] == 1 or r["used_solution"] == 1)
        )

        # Last 7 days real weekly progress
        today_date = datetime.now(timezone.utc).date()
        start_date = (today_date - timedelta(days=6)).isoformat()
        log_rows = conn.execute(
            "SELECT study_date, target_minutes, minutes_logged FROM study_logs WHERE study_date >= ?",
            (start_date,),
        ).fetchall()
        log_by_date = {r["study_date"]: dict(r) for r in log_rows}
        weekly_progress = []
        for offset in range(6, -1, -1):
            d = (today_date - timedelta(days=offset)).isoformat()
            entry = log_by_date.get(d)
            weekly_progress.append(
                {
                    "date": d,
                    "minutes_logged": int(entry["minutes_logged"]) if entry else 0,
                    "target_minutes": int(entry["target_minutes"])
                    if entry
                    else int(settings["daily_target_minutes"]),
                }
            )

        upcoming_rows = conn.execute(
            """
            SELECT id, topic_id, card_type, prompt, due_date, interval_days
            FROM revision_cards
            ORDER BY due_date ASC
            LIMIT 5
            """
        ).fetchall()

        today_plan = get_or_create_today_plan(conn)

        return {
            "current_stage": {
                "id": active_stage.id,
                "number": active_stage.number,
                "title": active_stage.title,
            },
            "current_topic": {
                "id": active_topic.id,
                "title": active_topic.title,
                "short_goal": active_topic.short_goal,
                "status": statuses[active_topic.id],
                "authored": active_topic.authored,
            },
            "today_objective": active_topic.short_goal,
            "assigned_problem": dict(assigned_row) if assigned_row else None,
            "daily_streak": _compute_daily_streak(conn),
            "topics_completed": topics_completed,
            "total_authored_topics": sum(1 for t in TOPICS if t.authored),
            "total_curriculum_topics": len(TOPICS),
            "topics_requiring_revision": len(revision_topic_ids),
            "problems_attempted": problems_attempted,
            "independently_solved": independently_solved,
            "solved_with_assistance": solved_with_assistance,
            "weekly_progress": weekly_progress,
            "upcoming_revisions": [
                {
                    **dict(r),
                    "topic_title": TOPIC_MAP[r["topic_id"]].title if r["topic_id"] in TOPIC_MAP else r["topic_id"],
                }
                for r in upcoming_rows
            ],
            "today_plan": today_plan,
        }


@app.get("/api/curriculum")
def get_curriculum() -> dict[str, Any]:
    """Return full 8-stage curriculum with prerequisite states."""
    with get_conn() as conn:
        return build_curriculum_payload(conn)


@app.post("/api/topics/{topic_id}/open")
def open_topic(topic_id: str) -> dict[str, Any]:
    """Open a topic after verifying prerequisites."""
    with get_conn() as conn:
        try:
            return record_topic_open(conn, topic_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.get("/api/planner/today")
def get_today_planner() -> dict[str, Any]:
    """Get today's daily study plan blocks."""
    with get_conn() as conn:
        return get_or_create_today_plan(conn)


@app.post("/api/planner/today/toggle")
def toggle_today_planner_block(payload: ToggleBlockRequest) -> dict[str, Any]:
    """Toggle completion of one daily study block."""
    with get_conn() as conn:
        try:
            return toggle_study_block(conn, payload.block_id, payload.completed)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/settings")
def get_settings() -> dict[str, Any]:
    """Return learner settings."""
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM learner_settings WHERE id = 1").fetchone()
        return dict(row)


@app.get("/api/lessons/{topic_id}")
def get_lesson(topic_id: str) -> dict[str, Any]:
    """Return full 10-step Intuition Engine lesson and learner progress."""
    with get_conn() as conn:
        try:
            return get_lesson_detail(conn, topic_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/step")
def complete_lesson_step(topic_id: str, payload: StepCompleteRequest) -> dict[str, Any]:
    """Mark one Intuition Engine step (1-10) completed."""
    with get_conn() as conn:
        try:
            return mark_lesson_step_completed(conn, topic_id, payload.step_number)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/submit-numerical")
def submit_numerical(topic_id: str, payload: NumericalSubmitRequest) -> dict[str, Any]:
    """Grade numerical exercises for a lesson."""
    with get_conn() as conn:
        try:
            return grade_numerical_exercises(conn, topic_id, payload.answers)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/submit-intuition")
def submit_intuition(topic_id: str, payload: IntuitionSubmitRequest) -> dict[str, Any]:
    """Grade intuition check questions for a lesson."""
    with get_conn() as conn:
        try:
            return grade_intuition_questions(conn, topic_id, payload.answers)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/mastery-check")
def submit_mastery_check(topic_id: str, payload: MasteryCheckRequest) -> dict[str, Any]:
    """Record own-words summary and confidence, then check full mastery."""
    with get_conn() as conn:
        try:
            return complete_mastery_check(
                conn, topic_id, payload.confidence_rating, payload.own_words_summary
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.put("/api/settings")
def update_settings(payload: SettingsUpdate) -> dict[str, Any]:
    """Update daily study target and mentor mode."""
    now = utc_now_iso()
    with get_conn() as conn:
        conn.execute(
            """
            UPDATE learner_settings
            SET daily_target_minutes = ?, ai_mode = ?, updated_at = ?
            WHERE id = 1
            """,
            (payload.daily_target_minutes, payload.ai_mode, now),
        )
        today = datetime.now(timezone.utc).date().isoformat()
        conn.execute(
            "UPDATE study_logs SET target_minutes = ?, updated_at = ? WHERE study_date = ?",
            (payload.daily_target_minutes, now, today),
        )
        row = conn.execute("SELECT * FROM learner_settings WHERE id = 1").fetchone()
        return dict(row)


@app.get("/api/lessons/{topic_id}")
def get_lesson(topic_id: str) -> dict[str, Any]:
    """Return full 10-step Intuition Engine lesson and learner progress."""
    with get_conn() as conn:
        try:
            return get_lesson_detail(conn, topic_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/step")
def complete_lesson_step(topic_id: str, payload: StepCompleteRequest) -> dict[str, Any]:
    """Mark one Intuition Engine step (1-10) completed."""
    with get_conn() as conn:
        try:
            return mark_lesson_step_completed(conn, topic_id, payload.step_number)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/submit-numerical")
def submit_numerical(topic_id: str, payload: NumericalSubmitRequest) -> dict[str, Any]:
    """Grade numerical exercises for a lesson."""
    with get_conn() as conn:
        try:
            return grade_numerical_exercises(conn, topic_id, payload.answers)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/submit-intuition")
def submit_intuition(topic_id: str, payload: IntuitionSubmitRequest) -> dict[str, Any]:
    """Grade intuition check questions for a lesson."""
    with get_conn() as conn:
        try:
            return grade_intuition_questions(conn, topic_id, payload.answers)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.post("/api/lessons/{topic_id}/mastery-check")
def submit_mastery_check(topic_id: str, payload: MasteryCheckRequest) -> dict[str, Any]:
    """Record own-words summary and confidence, then check full mastery."""
    with get_conn() as conn:
        try:
            return complete_mastery_check(
                conn, topic_id, payload.confidence_rating, payload.own_words_summary
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc
