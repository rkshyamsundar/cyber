"""CyberSafe API — rule-based detection with optional NVIDIA explanations."""

import logging
from typing import Optional

from fastapi import FastAPI, HTTPException, Request, Header, UploadFile, File
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import field_validator

from config import settings
from core import run_check, RateLimitedError
from detection.app_lookup import LookupUnavailable, lookup_app
from detection.apk_scan import scan_apk_bytes, ApkParseError
from n8n_client import scan_with_n8n, to_check_response, N8NUnavailable
from schemas.models import (
    AppLookupRequest,
    CheckRequest,
    CheckResponse,
    ErrorBody,
    StatsResponse,
)
from supabase_client import (
    _close_client,
    _set_client_for_test,
    check_rate_limit,
    hash_caller,
    increment_daily_usage,
)

app = FastAPI(title="CyberSafe API", version="0.2.0")

# CORS
cors_origins = settings.cors_origins or ["http://localhost:5173", "http://127.0.0.1:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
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
    return {"status": "ok", "nvidia_enabled": settings.nvidia_enabled, "supabase_configured": settings.supabase_configured}


@app.get("/api/stats", response_model=StatsResponse)
def stats() -> StatsResponse:
    return StatsResponse(**COUNTS)


@app.post("/api/check", response_model=CheckResponse)
def check(payload: CheckIn, request: Request) -> CheckResponse:
    if not CheckRequest.has_input(payload.model_dump()):
        raise HTTPException(status_code=400, detail="Provide a message (text) or a link (url) to check.")

    caller_ip = request.client.host if request.client else "unknown"
    try:
        result = run_check("scam_check", payload.text, payload.url, caller_ip)
    except RateLimitedError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc

    COUNTS["messages_checked"] += 1
    return result.response


@app.post("/api/check-ai")
async def check_ai(payload: CheckIn, request: Request):
    text = payload.text
    if not text or not text.strip():
        return _error(422, "Provide a message (text) to check.")
    if len(text) > 2000:
        return _error(422, "Message must be 2000 characters or fewer.")

    caller_ip = request.client.host if request.client else "unknown"
    key_hash = hash_caller(caller_ip)

    try:
        rl = check_rate_limit(key_hash)
    except Exception:
        rl = type("obj", (object,), {"allowed": True})()

    if not rl.allowed:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please slow down.")

    if not increment_daily_usage("nvidia"):
        return _error(429, "Daily AI check limit reached. Please try again tomorrow.")

    try:
        n8n_result = await scan_with_n8n(text.strip())
    except N8NUnavailable:
        return JSONResponse(
            status_code=502,
            content=ErrorBody(error="server_error", message="The AI check is unavailable right now.").model_dump(),
        )

    converted = to_check_response(n8n_result)
    if not converted:
        return _error(422, "That doesn't look like a message to check.")

    COUNTS["messages_checked"] += 1
    return converted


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


@app.post("/api/scan-app/apk")
async def scan_apk_upload(request: Request, file: UploadFile = File(...)):
    # Validate extension
    filename = file.filename or ""
    if not filename.lower().endswith(".apk"):
        return _error(422, "File must be an .apk")

    caller_ip = request.client.host if request.client else "unknown"
    key_hash = hash_caller(caller_ip)

    # Rate limit
    try:
        rl = check_rate_limit(key_hash)
    except Exception:
        rl = type("obj", (object,), {"allowed": True})()

    if not rl.allowed:
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please slow down.")

    # Read file in chunks, enforce 50 MB limit
    MAX_SIZE = 50 * 1024 * 1024
    CHUNK_SIZE = 1024 * 1024
    chunks = []
    total = 0
    try:
        while True:
            chunk = await file.read(CHUNK_SIZE)
            if not chunk:
                break
            total += len(chunk)
            if total > MAX_SIZE:
                return _error(422, "File too large. Maximum size is 50 MB.")
            chunks.append(chunk)
    finally:
        await file.close()

    if total == 0:
        return _error(422, "Empty file.")

    apk_bytes = b"".join(chunks)

    # Scan APK
    result = await scan_apk_bytes(apk_bytes, key_hash)
    COUNTS["apps_scanned"] += 1
    return result


# Telegram webhook (always registered, checks token at runtime)
from supabase_client import SupabaseError, hash_caller, set_telegram_mode, get_telegram_mode, clear_telegram_mode

log = logging.getLogger(__name__)

TELEGRAM_API = ""

class TelegramUpdate(dict):
    pass

@app.post("/telegram/webhook")
async def telegram_webhook(
    request: Request,
    x_telegram_bot_api_secret_token: Optional[str] = Header(None, alias="X-Telegram-Bot-Api-Secret-Token"),
):
    try:
        # Check if Telegram is configured
        if not settings.telegram_bot_token:
            raise HTTPException(status_code=404, detail="Telegram not configured")

        # Verify secret token
        if settings.telegram_webhook_secret and x_telegram_bot_api_secret_token != settings.telegram_webhook_secret:
            raise HTTPException(status_code=401, detail="Invalid webhook secret")

        body = await request.json()
        update = TelegramUpdate(body)

        # Only handle private chat messages
        message = update.get("message") or update.get("edited_message")
        if not message:
            return {"ok": True}

        chat = message.get("chat", {})
        if chat.get("type") != "private":
            return {"ok": True}

        user = message.get("from", {})
        user_id = str(user.get("id", ""))
        if not user_id:
            return {"ok": True}

        text = message.get("text", "")
        if not text:
            return {"ok": True}

        user_hash = hash_caller(f"tg:{user_id}")

        # Handle commands
        if text.startswith("/"):
            await handle_telegram_command(user_hash, text, chat["id"])
            return {"ok": True}

        # Handle plain text with active mode
        await handle_telegram_text(user_hash, text, chat["id"])
        return {"ok": True}
    except HTTPException:
        raise
    except Exception as exc:
        log.warning("[telegram] webhook error: %s", exc)
        return {"ok": True}


async def handle_telegram_command(user_hash: str, text: str, chat_id: int) -> None:
    parts = text.split(maxsplit=1)
    cmd = parts[0].lower()
    arg = parts[1].strip() if len(parts) > 1 else ""

    if cmd == "/start":
        await send_telegram(chat_id, "Welcome! Use /scamchecker <message> or /appchecker <app name>.")
    elif cmd == "/help":
        await send_telegram(
            chat_id,
            "Commands:\n"
            "/scamchecker <text or link> — check for scams\n"
            "/appchecker <app name or package> — verify an app\n"
            "/help — show this help",
        )
    elif cmd == "/scamchecker":
        if arg:
            await run_telegram_check(user_hash, "scam_check", arg, None, chat_id)
        else:
            try:
                ok = set_telegram_mode(user_hash, "scam_check")
                if not ok:
                    log.warning("[telegram] failed to set mode")
            except SupabaseError:
                pass
            await send_telegram(chat_id, "Send me a message or link to check for scams.")
    elif cmd == "/appchecker":
        if arg:
            await run_telegram_check(user_hash, "app_check", arg, None, chat_id)
        else:
            try:
                ok = set_telegram_mode(user_hash, "app_check")
                if not ok:
                    log.warning("[telegram] failed to set mode")
            except SupabaseError:
                pass
            await send_telegram(chat_id, "Send me an app name or package to verify.")
    else:
        await send_telegram(chat_id, "Unknown command. Use /help to see available commands.")


async def handle_telegram_text(user_hash: str, text: str, chat_id: int) -> None:
    mode = None
    try:
        mode = get_telegram_mode(user_hash)
    except SupabaseError:
        pass
    if not mode:
        await send_telegram(chat_id, "Use /scamchecker or /appchecker to start a check.")
        return
    await run_telegram_check(user_hash, mode, text, None, chat_id)
    try:
        clear_telegram_mode(user_hash)
    except SupabaseError:
        pass


async def run_telegram_check(user_hash: str, mode: str, text: str, url: str | None, chat_id: int) -> None:
    try:
        result = run_check(mode, text, url, user_hash, context="telegram")
        response = result.response

        # Build reply from code templates
        lines = [
            f"Verdict: {response.verdict.upper()} (score {response.score})",
            f"Type: {response.scam_type}",
            f"Advice: {response.advice}",
        ]

        if response.reasons:
            lines.append("Reasons:")
            for r in response.reasons[:3]:
                lines.append(f"  • {r['label']}: {r['evidence'][:100]}")

        # No rule matches - send fixed message
        if not response.reasons and not response.link_flags:
            lines = [
                "Nothing in this matched our scam patterns. If you're unsure, don't pay or click."
            ]
        elif result.nvidia_called:
            # NVIDIA was called - check if explanation is valid
            if response.explanation:
                lines.append(f"Explanation: {response.explanation}")
            else:
                # Model returned is_checkable=false, invalid JSON, or validation failed
                lines.append("I can only check suspicious messages, links and apps.")
        elif result.degraded and not result.nvidia_called:
            lines.append("(Explanation unavailable — running in rules-only mode or limit reached)")

        await send_telegram(chat_id, "\n".join(lines))
    except RateLimitedError:
        await send_telegram(chat_id, "Rate limit exceeded. Please wait a bit and try again.")
    except Exception:
        await send_telegram(chat_id, "Something went wrong. Please try again later.")


async def send_telegram(chat_id: int, text: str) -> None:
    if not settings.telegram_bot_token:
        return
    import httpx
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            await client.post(
                f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage",
                json={"chat_id": chat_id, "text": text}
            )
    except Exception:
        pass


@app.on_event("shutdown")
def shutdown():
    _close_client()