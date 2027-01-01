"""FastAPI entry point for ML GYM."""

from __future__ import annotations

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
    MentorInteractRequest,
    MentorResetRequest,
    NumericalSubmitRequest,
    ProblemPrepSaveRequest,
    RevisionCreateRequest,
    RevisionReviewRequest,
    SettingsUpdate,
    StepCompleteRequest,
    ToggleBlockRequest,
    TrackerCreateRequest,
    TrackerUpdateRequest,
)
from app.services.fsrs import create_custom_revision_card, get_revision_queue, review_revision_card
from app.services.lessons import (
    complete_mastery_check,
    get_lesson_detail,
    grade_intuition_questions,
    grade_numerical_exercises,
    mark_lesson_step_completed,
)
from app.services.library import log_library_problem_progress, query_library
from app.services.mastery import build_curriculum_payload, compute_topic_statuses, record_topic_open
from app.services.mentor import get_or_create_thread, interact_with_mentor, reset_mentor_thread
from app.services.planner import get_or_create_today_plan, toggle_study_block
from app.services.prep import get_problem_prep, save_problem_prep
from app.services.tracker import create_tracked_problem, list_tracked_problems, update_tracked_problem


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

        recommendations = []
        if due_revision_rows:
            recommendations.append(
                {
                    "type": "revision",
                    "message": f"You have {len(due_revision_rows)} revision card(s) due today. Review them before starting new topics.",
                    "action_tab": "revision",
                }
            )
        reconstruct_rows = conn.execute(
            """
            SELECT title FROM tensortonic_problems
            WHERE status = 'completed' AND used_solution = 1 AND independently_reconstructed = 0
            LIMIT 1
            """
        ).fetchall()
        if reconstruct_rows:
            recommendations.append(
                {
                    "type": "reconstruct",
                    "message": f"Try rebuilding '{reconstruct_rows[0]['title']}' from scratch without looking at the solution.",
                    "action_tab": "prep-tracker",
                }
            )
        if low_confidence_rows:
            low_id = low_confidence_rows[0]["topic_id"]
            low_title = TOPIC_MAP[low_id].title if low_id in TOPIC_MAP else low_id
            recommendations.append(
                {
                    "type": "simplify",
                    "message": f"You rated '{low_title}' low confidence. Try the Visual Lab or ask the Socratic Mentor to explain it more simply.",
                    "action_tab": "visual-lab",
                }
            )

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
            "recommendations": recommendations,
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


@app.get("/api/prep/problem/{slug}")
def get_problem_specific_prep(slug: str) -> dict[str, Any]:
    """Get 10-question Problem-Solving Intuition Builder tailored to a specific TensorTonic problem."""
    with get_conn() as conn:
        try:
            return get_problem_prep(conn, "", problem_slug=slug)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.put("/api/prep/problem/{slug}")
def put_problem_specific_prep(slug: str, payload: ProblemPrepSaveRequest) -> dict[str, Any]:
    """Save 10-question decomposition and pseudocode for a specific TensorTonic problem."""
    with get_conn() as conn:
        try:
            return save_problem_prep(conn, "", payload.answers, payload.pseudocode, problem_slug=slug)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.get("/api/prep/{topic_id}")
def get_prep(topic_id: str) -> dict[str, Any]:
    """Get 10-question Problem-Solving Intuition Builder state."""
    with get_conn() as conn:
        try:
            return get_problem_prep(conn, topic_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.put("/api/prep/{topic_id}")
def put_prep(topic_id: str, payload: ProblemPrepSaveRequest) -> dict[str, Any]:
    """Save 10-question decomposition and pseudocode."""
    with get_conn() as conn:
        try:
            return save_problem_prep(conn, topic_id, payload.answers, payload.pseudocode)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc
        except PermissionError as exc:
            raise HTTPException(status_code=403, detail=str(exc)) from exc


@app.get("/api/library/problems")
def get_library_problems(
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
    """Return complete organized TensorTonic library with search, filtering, and learner progress."""
    with get_conn() as conn:
        return query_library(
            conn,
            q=q,
            stage_id=stage_id,
            topic_id=topic_id,
            difficulty=difficulty,
            availability=availability,
            status=status,
            sort=sort,
            offset=offset,
            limit=limit,
        )


@app.post("/api/library/problems/{slug}/log")
def log_library_problem(slug: str, payload: TrackerUpdateRequest) -> dict[str, Any]:
    """Record attempts, completion, hints/solution flags, reconstruction, or notes for any catalog problem."""
    with get_conn() as conn:
        try:
            return log_library_problem_progress(conn, slug, payload.model_dump(exclude_none=True))
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/tracker/problems")
def get_tracker_problems() -> dict[str, Any]:
    """List all TensorTonic practice tracker records."""
    with get_conn() as conn:
        return list_tracked_problems(conn)


@app.post("/api/tracker/problems")
def add_tracker_problem(payload: TrackerCreateRequest) -> dict[str, Any]:
    """Add a TensorTonic problem link associated with a curriculum topic."""
    with get_conn() as conn:
        try:
            return create_tracked_problem(
                conn,
                payload.topic_id,
                payload.title,
                payload.url,
                payload.difficulty_rating,
                payload.assign_today,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.patch("/api/tracker/problems/{problem_id}")
def patch_tracker_problem(problem_id: int, payload: TrackerUpdateRequest) -> dict[str, Any]:
    """Update status, attempts, hints/solution flags, reconstruction, or notes."""
    with get_conn() as conn:
        try:
            return update_tracked_problem(
                conn, problem_id, payload.model_dump(exclude_none=True)
            )
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/revision/queue")
def get_revision() -> dict[str, Any]:
    """Return FSRS spaced-repetition queue."""
    with get_conn() as conn:
        return get_revision_queue(conn)


@app.post("/api/revision/cards/{card_id}/review")
def submit_card_review(card_id: str, payload: RevisionReviewRequest) -> dict[str, Any]:
    """Submit a review rating for a revision card."""
    with get_conn() as conn:
        try:
            return review_revision_card(conn, card_id, payload.rating, payload.learner_answer)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/revision/cards")
def add_revision_card(payload: RevisionCreateRequest) -> dict[str, Any]:
    """Create a custom recall, numerical, own-words, or mistake card."""
    with get_conn() as conn:
        try:
            return create_custom_revision_card(
                conn, payload.topic_id, payload.card_type, payload.prompt, payload.guidance
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/mentor/thread")
def get_mentor_thread(topic_id: str) -> dict[str, Any]:
    """Get active Socratic Mentor conversation thread for a topic."""
    with get_conn() as conn:
        try:
            return get_or_create_thread(conn, topic_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/mentor/interact")
def post_mentor_interact(payload: MentorInteractRequest) -> dict[str, Any]:
    """Ask a question, request next hint (1-5), simplify explanation, or review text."""
    with get_conn() as conn:
        try:
            return interact_with_mentor(conn, payload.topic_id, payload.action, payload.message)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/mentor/reset")
def post_mentor_reset(payload: MentorResetRequest) -> dict[str, Any]:
    """Reset Socratic Mentor thread back to Hint 1."""
    with get_conn() as conn:
        try:
            return reset_mentor_thread(conn, payload.topic_id)
        except ValueError as exc:
            raise HTTPException(status_code=404, detail=str(exc)) from exc


STATE_TABLES = (
    "learner_settings",
    "topic_progress",
    "study_logs",
    "tensortonic_problems",
    "problem_preps",
    "revision_cards",
    "revision_history",
    "mentor_threads",
    "mentor_messages",
)


@app.get("/api/state/export")
def export_state() -> dict[str, Any]:
    """Export all learner activity as JSON for backup and serverless cold-start recovery."""
    with get_conn() as conn:
        tables = {
            name: [dict(r) for r in conn.execute(f"SELECT * FROM {name}").fetchall()]
            for name in STATE_TABLES
        }
        has_problem_activity = any(
            r.get("attempts", 0) > 0
            or r.get("status", "not_started") != "not_started"
            or bool(r.get("notes", ""))
            or r.get("is_curated", 1) == 0
            for r in tables["tensortonic_problems"]
        )
        has_activity = bool(
            tables["topic_progress"]
            or tables["study_logs"]
            or tables["problem_preps"]
            or has_problem_activity
        )
        return {"version": 1, "has_activity": has_activity, "tables": tables}


@app.post("/api/state/import")
def import_state(payload: dict[str, Any]) -> dict[str, Any]:
    """Restore learner activity snapshot when the backend starts fresh (e.g. serverless cold start)."""
    tables = payload.get("tables")
    if not isinstance(tables, dict):
        raise HTTPException(status_code=400, detail="Invalid state snapshot")

    with get_conn() as conn:
        # Clear in reverse foreign-key order
        for name in reversed(STATE_TABLES):
            conn.execute(f"DELETE FROM {name}")

        for name in STATE_TABLES:
            rows = tables.get(name) or []
            if not rows:
                continue
            cols = list(rows[0].keys())
            placeholders = ", ".join("?" for _ in cols)
            col_sql = ", ".join(cols)
            for row in rows:
                conn.execute(
                    f"INSERT OR REPLACE INTO {name} ({col_sql}) VALUES ({placeholders})",
                    tuple(row[c] for c in cols),
                )
        return {"restored": True}
