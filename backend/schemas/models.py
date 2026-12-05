"""Pydantic models matching docs/api-contract.md exactly."""

from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, field_validator


class CheckRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: Optional[str] = None
    url: Optional[str] = None

    @field_validator("text")
    @classmethod
    def text_length(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v) > 5000:
            raise ValueError("text must be 5000 characters or fewer")
        return v

    @field_validator("url")
    @classmethod
    def url_length(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v) > 2000:
            raise ValueError("url must be 2000 characters or fewer")
        return v

    @classmethod
    def has_input(cls, data: dict) -> bool:
        return any(str(data.get(k) or "").strip() for k in ("text", "url"))


class Reason(BaseModel):
    code: str
    label: str
    evidence: str


class CheckResponse(BaseModel):
    verdict: Literal["safe", "suspicious", "scam"]
    score: int
    scam_type: Literal["phishing", "digital_arrest", "malicious_app", "other", "unknown"]
    reasons: list[Reason]
    link_flags: list[str]
    advice: str
    explanation: Optional[str] = None
    urls_found: list[str] = []
    highlights: list[dict] = []
    degraded: bool = False


class ErrorBody(BaseModel):
    error: str
    message: str


class AppLookupRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    query: str

    @field_validator("query")
    @classmethod
    def query_text(cls, v: str) -> str:
        clean = v.strip()
        if not clean:
            raise ValueError("Enter an app name or package name")
        if len(clean) > 200:
            raise ValueError("query must be 200 characters or fewer")
        return clean


class StatsResponse(BaseModel):
    messages_checked: int
    apps_scanned: int
    reports_submitted: int
