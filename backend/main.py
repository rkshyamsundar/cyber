"""CyberSafe API — rule-based detection only. Submitted text is never logged or stored."""

from typing import Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import field_validator

from detection.app_lookup import LookupUnavailable, lookup_app
from detection.scoring import score_message
from schemas.models import (
    AppLookupRequest,
    CheckRequest,
    CheckResponse,
    ErrorBody,
    StatsResponse,
)

app = FastAPI(title="CyberSafe API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# In-memory counters only (reset on restart). No fabricated values.
COUNTS = {"messages_checked": 0, "apps_scanned": 0, "reports_submitted": 0}


def _error(status: int, message: str) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        content=ErrorBody(error="invalid_input", message=message).model_dump(),
    )


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError) -> JSONResponse:
    for err in exc.errors():
        loc = ".".join(str(p) for p in err.get("loc", []) if p != "body")
        msg = err.get("msg", "Invalid input.")
        if msg.startswith("Value error, "):
            msg = msg[len("Value error, ") :]
        if loc in ("text", "url"):
            return _error(422, msg)
        if err.get("type") == "extra_forbidden":
            return _error(422, f"Unknown field: {loc}")
        if err.get("type") == "missing":
            return _error(422, "Provide a message (text) or a link (url) to check.")
    return _error(422, "Invalid input.")


@app.exception_handler(HTTPException)
async def http_error(request: Request, exc: HTTPException) -> JSONResponse:
    return _error(exc.status_code, str(exc.detail))


class CheckIn(CheckRequest):
    @field_validator("text", "url")
    @classmethod
    def not_blank(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not v.strip():
            return None
        return v


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/stats", response_model=StatsResponse)
def stats() -> StatsResponse:
    return StatsResponse(**COUNTS)


@app.post("/api/check", response_model=CheckResponse)
def check(payload: CheckIn) -> CheckResponse:
    if not CheckRequest.has_input(payload.model_dump()):
        raise HTTPException(status_code=400, detail="Provide a message (text) or a link (url) to check.")
    result = score_message(payload.text, payload.url)
    COUNTS["messages_checked"] += 1
    return CheckResponse(**result)


@app.post("/api/scan-app/lookup")
def scan_app_lookup(payload: AppLookupRequest):
    try:
        result = lookup_app(payload.query)
    except LookupUnavailable:
        return JSONResponse(
            status_code=502,
            content={
                "error": "lookup_unavailable",
                "code": "LOOKUP_UNAVAILABLE",
                "message": "We could not reach the app catalogue. Please try again.",
            },
        )
    if not result:
        return JSONResponse(
            status_code=404,
            content={
                "error": "not_found",
                "code": "APP_NOT_FOUND",
                "message": "We could not find that app on Google Play. Check the name or package and try again.",
            },
        )
    COUNTS["apps_scanned"] += 1
    return result
