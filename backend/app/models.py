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


class TrackerCreateRequest(BaseModel):
    topic_id: str
    title: str = Field(min_length=2)
    url: str = Field(min_length=8)
    difficulty_rating: int = Field(default=3, ge=1, le=5)
    assign_today: bool = True


class TrackerUpdateRequest(BaseModel):
    status: str | None = Field(default=None, pattern="^(not_started|attempted|completed)$")
    attempts: int | None = Field(default=None, ge=0)
    used_hints: bool | None = None
    used_solution: bool | None = None
    independently_reconstructed: bool | None = None
    difficulty_rating: int | None = Field(default=None, ge=1, le=5)
    notes: str | None = None
    assign_today: bool | None = None


class RevisionReviewRequest(BaseModel):
    rating: str = Field(pattern="^(again|hard|good|easy)$")
    learner_answer: str = ""


class RevisionCreateRequest(BaseModel):
    topic_id: str
    card_type: str = Field(pattern="^(recall|numerical|explain|mistake)$")
    prompt: str = Field(min_length=5)
    guidance: str = Field(min_length=3)


class MentorInteractRequest(BaseModel):
    topic_id: str
    action: str = Field(pattern="^(ask|next_hint|simpler|extra_exercise|review_text)$")
    message: str = ""


class MentorResetRequest(BaseModel):
    topic_id: str
