"""Pydantic schemas for ML GYM API requests and responses."""

from __future__ import annotations

from pydantic import BaseModel, Field


class SettingsUpdate(BaseModel):
    daily_target_minutes: int = Field(ge=20, le=240)
    ai_mode: str = Field(default="auto", pattern="^(auto|deterministic)$")


class ToggleBlockRequest(BaseModel):
    block_id: str
    completed: bool


class StepCompleteRequest(BaseModel):
    step_number: int = Field(ge=1, le=10)


class NumericalSubmitRequest(BaseModel):
    answers: dict[str, float]


class IntuitionSubmitRequest(BaseModel):
    answers: dict[str, int]


class MasteryCheckRequest(BaseModel):
    confidence_rating: int = Field(ge=1, le=5)
    own_words_summary: str = Field(min_length=1)


class ProblemPrepSaveRequest(BaseModel):
    answers: dict[str, str]
    pseudocode: str = ""
