"""Pydantic schemas for ML GYM API requests and responses."""

from __future__ import annotations

from pydantic import BaseModel, Field


class SettingsUpdate(BaseModel):
    daily_target_minutes: int = Field(ge=20, le=240)
    ai_mode: str = Field(default="auto", pattern="^(auto|deterministic)$")


class ToggleBlockRequest(BaseModel):
    block_id: str
    completed: bool
