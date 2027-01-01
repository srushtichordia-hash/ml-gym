"""Registry of all 15 authored Intuition Engine lessons."""

from __future__ import annotations

from typing import Any

from app.lessons.part1_vectors import LESSONS_PART_1
from app.lessons.part2_matrices_stats import LESSONS_PART_2
from app.lessons.part3_classical_ml import LESSONS_PART_3

LESSONS_BY_ID: dict[str, dict[str, Any]] = {
    **LESSONS_PART_1,
    **LESSONS_PART_2,
    **LESSONS_PART_3,
}
