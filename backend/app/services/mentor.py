"""Provider-independent Socratic AI Mentor with 5-level progressive hints and simple-English fallback."""

from __future__ import annotations

import os
import random
import sqlite3
from typing import Any

import httpx

from app.curriculum_data import TOPIC_MAP
from app.db import utc_now_iso
from app.lessons import LESSONS_BY_ID


HINT_LABELS = {
    1: "HINT 1 — Guiding Question",
    2: "HINT 2 — Conceptual Clue",
    3: "HINT 3 — Relevant Math Operation",
    4: "HINT 4 — Pseudocode",
    5: "HINT 5 — Small Numerical Example",
}


def _topic_hint_ladder(topic_id: str) -> dict[int, str]:
    """Build a beginner-friendly 5-hint ladder tailored to the topic."""
    lesson = LESSONS_BY_ID.get(topic_id)
    topic = TOPIC_MAP.get(topic_id)
    title = topic.title if topic else topic_id

    if not lesson:
        return {
            1: f"Before writing code for {title}, what are the inputs and what shape should the output have?",
            2: f"Think about the core goal: {topic.short_goal if topic else title}. Can you name the one math rule behind it?",
            3: "Write down each small math operation you would do with pen and paper on 2 tiny numbers.",
            4: "Pseudocode:\n1. Check input sizes and empty cases.\n2. Initialize your output variable.\n3. Loop through the numbers and apply the rule.\n4. Return the final result.",
            5: "Try with tiny numbers first: [2, 4] and [1, 3]. Calculate each step on paper before coding.",
        }

    steps_by_label = {s["label"]: s["body"] for s in lesson["steps"]}
    prep = lesson["prep_guidance"]
    return {
        1: (
            f"Let's think together about {title}. "
            f"In one short sentence, what goes IN, and what single thing should come OUT?"
        ),
        2: (
            f"Clue: {lesson['simple_summary']} "
            f"Think about this everyday picture: {steps_by_label.get('ANALOGY', '').splitlines()[0]}"
        ),
        3: f"Math operation to use:\n{steps_by_label.get('MATHEMATICS', '')}",
        4: f"High-level pseudocode (no full Python code):\n{steps_by_label.get('IMPLEMENTATION THINKING', '')}",
        5: (
            f"Tiny numerical walk-through ({prep['problem_name']}):\n"
            f"Example: {prep['tiny_example']}\n"
            f"{steps_by_label.get('NUMBERS', '')}"
        ),
    }


def _simpler_explanation(topic_id: str, depth: int) -> str:
    """Return a progressively simpler analogy and smaller numbers."""
    lesson = LESSONS_BY_ID.get(topic_id)
    topic = TOPIC_MAP.get(topic_id)
    title = topic.title if topic else topic_id

    analogies = [
        f"Let's make {title} super simple.\n\nImagine two short baskets of 2 numbers: [1, 2] and [3, 1].\n"
        f"Go one position at a time. Never rush the whole formula at once.\n"
        f"Core idea in 1 line: {lesson['simple_summary'] if lesson else (topic.short_goal if topic else title)}",
        f"Let's try a brand-new everyday picture for {title}.\n\n"
        f"Forget ML words for 10 seconds. Think of measuring points in a simple board game with numbers 1 and 2.\n"
        f"Step 1: Look at the first number.\nStep 2: Look at the second number.\nStep 3: Combine them cleanly.\n"
        f"Tell me which single step feels confusing right now, and we will zoom into just that step.",
    ]
    return analogies[(depth - 1) % len(analogies)]


def _generate_extra_exercise(topic_id: str) -> str:
    """Create a fresh tiny numerical exercise for practice."""
    a1, a2 = random.randint(1, 4), random.randint(1, 4)
    b1, b2 = random.randint(1, 4), random.randint(1, 4)

    if topic_id == "dot-product":
        return (
            f"Extra practice: Take A = [{a1}, {a2}] and B = [{b1}, {b2}].\n"
            f"Multiply matching pairs first ({a1}×{b1} and {a2}×{b2}), then add them together. What number do you get?"
        )
    if topic_id == "vector-addition":
        return f"Extra practice: Add A = [{a1}, {a2}] and B = [{b1}, {b2}] position by position."
    if topic_id == "mean-squared-error":
        return (
            f"Extra practice: True values = [{a1}, {a2 + 2}], Predictions = [{a1 + 1}, {a2}].\n"
            f"1. Find both errors. 2. Square each error. 3. Average the two squares."
        )
    if topic_id == "mean-and-variance":
        return f"Extra practice: Find the mean and variance of [{a1}, {a1 + 2}, {a1 + 4}]."
    return (
        f"Extra practice for {TOPIC_MAP[topic_id].title if topic_id in TOPIC_MAP else topic_id}:\n"
        f"Pick tiny numbers x = [{a1}, {a2}] and trace every step on paper before opening TensorTonic."
    )


def _review_learner_text(topic_id: str, text: str) -> str:
    """Review learner's own-words explanation or pseudocode constructively."""
    cleaned = text.strip()
    if len(cleaned) < 12:
        return "Try writing 1 or 2 full sentences so I can see how you picture the steps."

    lowered = cleaned.lower()
    checks = []
    if any(k in lowered for k in ("loop", "for", "each", "position", "index", "pair")):
        checks.append("Good: you thought about walking through elements step by step.")
    else:
        checks.append("Question: how will your steps walk through each number one by one?")

    if any(k in lowered for k in ("length", "shape", "size", "empty", "zero", "match")):
        checks.append("Great: you remembered to check edge cases or shapes!")
    else:
        checks.append("Watch out: what should happen if input lengths do not match, or a divisor is 0?")

    if topic_id in ("dot-product", "mean-squared-error", "mean-and-variance") and "sum" not in lowered and "add" not in lowered:
        checks.append("Remember: this concept finishes by adding values together into a single result.")

    return "\n".join(checks)


def _try_optional_llm(
    topic_id: str,
    user_prompt: str,
    hint_level: int,
    ai_mode: str,
) -> tuple[str | None, str]:
    """Optional provider-independent LLM call when env key is set; falls back cleanly on error."""
    if ai_mode == "deterministic":
        return None, "deterministic"

    api_key = os.environ.get("ML_GYM_AI_API_KEY")
    if not api_key:
        return None, "deterministic"

    base_url = os.environ.get("ML_GYM_AI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("ML_GYM_AI_MODEL", "gpt-4o-mini")
    topic = TOPIC_MAP.get(topic_id)
    system_prompt = (
        "You are a patient personal ML teacher in ML GYM. "
        "Use short sentences and simple beginner English. "
        "Explain one idea at a time. Use small numbers. "
        "NEVER give complete Python code solutions. "
        f"Current topic: {topic.title if topic else topic_id}. "
        f"Current hint level: {HINT_LABELS.get(hint_level, 'HINT 1')}."
    )
    try:
        resp = httpx.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.4,
                "max_tokens": 350,
            },
            timeout=8.0,
        )
        resp.raise_for_status()
        content = resp.json()["choices"][0]["message"]["content"].strip()
        if content:
            return content, f"llm:{model}"
    except Exception:
        pass
    return None, "deterministic"


def get_or_create_thread(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Return active Socratic Mentor thread and messages for a topic."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")

    row = conn.execute(
        "SELECT * FROM mentor_threads WHERE topic_id = ? ORDER BY id DESC LIMIT 1",
        (topic_id,),
    ).fetchone()
    now = utc_now_iso()
    if not row:
        cur = conn.execute(
            """
            INSERT INTO mentor_threads (topic_id, current_hint_level, simpler_depth, created_at, updated_at)
            VALUES (?, 1, 0, ?, ?)
            """,
            (topic_id, now, now),
        )
        thread_id = cur.lastrowid
        welcome = (
            f"Hi! I am your ML GYM teacher for {TOPIC_MAP[topic_id].title}. "
            "Ask me anything in simple words, click Next Hint when stuck, or click 'Explain this more simply' anytime."
        )
        conn.execute(
            """
            INSERT INTO mentor_messages (thread_id, role, hint_level, content, provider_used, created_at)
            VALUES (?, 'mentor', 1, ?, 'deterministic', ?)
            """,
            (thread_id, welcome, now),
        )
        row = conn.execute("SELECT * FROM mentor_threads WHERE id = ?", (thread_id,)).fetchone()

    messages = [
        dict(m)
        for m in conn.execute(
            "SELECT * FROM mentor_messages WHERE thread_id = ? ORDER BY id ASC",
            (row["id"],),
        ).fetchall()
    ]
    return {
        "thread": dict(row),
        "hint_label": HINT_LABELS.get(row["current_hint_level"], HINT_LABELS[1]),
        "messages": messages,
    }


def interact_with_mentor(
    conn: sqlite3.Connection,
    topic_id: str,
    action: str,
    message: str = "",
) -> dict[str, Any]:
    """Process a learner question, progressive hint request, simpler request, or review."""
    state = get_or_create_thread(conn, topic_id)
    thread = state["thread"]
    thread_id = thread["id"]
    hint_level = int(thread["current_hint_level"])
    simpler_depth = int(thread["simpler_depth"])

    settings = conn.execute("SELECT ai_mode FROM learner_settings WHERE id = 1").fetchone()
    ai_mode = settings["ai_mode"] if settings else "auto"
    now = utc_now_iso()

    user_text = message.strip()
    if action == "next_hint":
        user_text = user_text or f"Give me Hint {hint_level}"
    elif action == "simpler":
        user_text = user_text or "Explain this more simply."
    elif action == "extra_exercise":
        user_text = user_text or "Give me another small numerical exercise."

    if user_text:
        conn.execute(
            """
            INSERT INTO mentor_messages (thread_id, role, hint_level, content, provider_used, created_at)
            VALUES (?, 'learner', ?, ?, 'user', ?)
            """,
            (thread_id, hint_level, user_text, now),
        )

    ladder = _topic_hint_ladder(topic_id)
    provider_used = "deterministic"

    if action == "next_hint":
        reply = f"[{HINT_LABELS[hint_level]}]\n{ladder[hint_level]}"
        next_level = min(5, hint_level + 1)
        conn.execute(
            "UPDATE mentor_threads SET current_hint_level = ?, updated_at = ? WHERE id = ?",
            (next_level, now, thread_id),
        )
    elif action == "simpler":
        next_depth = simpler_depth + 1
        llm_reply, provider_used = _try_optional_llm(
            topic_id,
            f"Explain {TOPIC_MAP[topic_id].title} much more simply with a fresh analogy and tiny numbers.",
            hint_level,
            ai_mode,
        )
        reply = llm_reply or _simpler_explanation(topic_id, next_depth)
        conn.execute(
            "UPDATE mentor_threads SET simpler_depth = ?, updated_at = ? WHERE id = ?",
            (next_depth, now, thread_id),
        )
    elif action == "extra_exercise":
        reply = _generate_extra_exercise(topic_id)
    elif action == "review_text":
        reply = _review_learner_text(topic_id, message)
    else:
        llm_reply, provider_used = _try_optional_llm(topic_id, message, hint_level, ai_mode)
        if llm_reply:
            reply = llm_reply
        else:
            # Deterministic Socratic reply starts at current hint level without dumping solutions
            reply = (
                f"Good question! Before jumping to code:\n\n"
                f"[{HINT_LABELS[hint_level]}]\n{ladder[hint_level]}"
            )

    conn.execute(
        """
        INSERT INTO mentor_messages (thread_id, role, hint_level, content, provider_used, created_at)
        VALUES (?, 'mentor', ?, ?, ?, ?)
        """,
        (thread_id, hint_level, reply, provider_used, now),
    )
    return get_or_create_thread(conn, topic_id)


def reset_mentor_thread(conn: sqlite3.Connection, topic_id: str) -> dict[str, Any]:
    """Start a fresh Socratic thread back at Hint Level 1."""
    if topic_id not in TOPIC_MAP:
        raise ValueError(f"Unknown topic: {topic_id}")
    now = utc_now_iso()
    cur = conn.execute(
        """
        INSERT INTO mentor_threads (topic_id, current_hint_level, simpler_depth, created_at, updated_at)
        VALUES (?, 1, 0, ?, ?)
        """,
        (topic_id, now, now),
    )
    conn.execute(
        """
        INSERT INTO mentor_messages (thread_id, role, hint_level, content, provider_used, created_at)
        VALUES (?, 'mentor', 1, ?, 'deterministic', ?)
        """,
        (
            cur.lastrowid,
            f"Fresh start on {TOPIC_MAP[topic_id].title}! Tell me where you feel stuck.",
            now,
        ),
    )
    return get_or_create_thread(conn, topic_id)
