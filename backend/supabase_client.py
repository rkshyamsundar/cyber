"""Supabase client wrapper for rate limiting, caching, and daily usage."""

import hashlib
import hmac
import logging
import json
import time
from dataclasses import dataclass
from datetime import datetime, timezone

import httpx

from config import settings


class SupabaseError(RuntimeError):
    pass


log = logging.getLogger(__name__)

_client: httpx.Client | None = None


def _get_client() -> httpx.Client:
    global _client
    if _client is None:
        _client = httpx.Client(
            base_url=f"{settings.supabase_url}/rest/v1",
            headers={
                "apikey": settings.supabase_service_key,
                "Authorization": f"Bearer {settings.supabase_service_key}",
                "Content-Type": "application/json",
                "Prefer": "return=minimal",
            },
            timeout=10.0,
        )
    return _client


def _close_client() -> None:
    global _client
    if _client:
        _client.close()
        _client = None


def _log_error(func_name: str, resp: httpx.Response) -> None:
    """Log only status code and Supabase error code/message."""
    code = msg = None
    try:
        err = resp.json()
        if isinstance(err, dict):
            code = err.get("code")
            msg = err.get("message")
    except Exception:
        pass
    log.warning("[supabase] %s failed: status=%s code=%s message=%s", func_name, resp.status_code, code, msg)


def _is_empty_response(resp: httpx.Response) -> bool:
    """Check if response is empty, 204, or null."""
    return resp.status_code == 204 or not resp.content or resp.text.strip() in ("", "null")


def _safe_json(resp: httpx.Response):
    """Safely parse JSON, return None on failure."""
    try:
        return resp.json()
    except Exception:
        return None


def _now_iso() -> str:
    """Current time as ISO 8601 with timezone (timestamptz)."""
    return datetime.now(timezone.utc).isoformat()


def hash_caller(caller_id: str) -> str:
    """HMAC-SHA256 of caller_id with HASH_SALT."""
    return hmac.new(
        settings.hash_salt.encode(), caller_id.encode(), hashlib.sha256
    ).hexdigest()


def make_cache_key(mode: str, text: str | None, url: str | None) -> str:
    """Hash of mode + normalized input for cache key."""
    normalized = "\n".join(p.strip().lower() for p in (text, url) if p)
    raw = f"{mode}|{normalized}"
    return hashlib.sha256(raw.encode()).hexdigest()


@dataclass
class RateLimitResult:
    allowed: bool
    hourly_count: int
    daily_count: int


def check_rate_limit(key_hash: str) -> RateLimitResult:
    """Call Supabase check_rate_limit function."""
    client = _get_client()
    try:
        resp = client.post(
            "/rpc/check_rate_limit",
            json={
                "p_key_hash": key_hash,
                "p_hourly_limit": settings.hourly_limit,
                "p_daily_limit": settings.daily_limit,
            },
        )
        if _is_empty_response(resp):
            log.warning("[supabase] check_rate_limit empty response, allowing request")
            return RateLimitResult(allowed=True, hourly_count=0, daily_count=0)
        if resp.status_code >= 400:
            _log_error("check_rate_limit", resp)
            return RateLimitResult(allowed=True, hourly_count=0, daily_count=0)
        allowed = _safe_json(resp)
        return RateLimitResult(allowed=bool(allowed), hourly_count=0, daily_count=0)
    except httpx.HTTPError as exc:
        log.warning("[supabase] check_rate_limit request failed: %s", exc)
        return RateLimitResult(allowed=True, hourly_count=0, daily_count=0)


def increment_daily_usage(kind: str) -> bool:
    """Call Supabase increment_daily_usage function."""
    client = _get_client()
    try:
        resp = client.post(
            "/rpc/increment_daily_usage",
            json={"p_kind": kind, "p_cap": settings.global_daily_nvidia_cap},
        )
        if _is_empty_response(resp):
            log.warning("[supabase] increment_daily_usage empty response, treating as false")
            return False
        if resp.status_code >= 400:
            _log_error("increment_daily_usage", resp)
            return False
        result = _safe_json(resp)
        return bool(result)
    except httpx.HTTPError as exc:
        log.warning("[supabase] increment_daily_usage request failed: %s", exc)
        return False


def get_cache(cache_key: str) -> dict | None:
    """Get cached verdict from check_cache."""
    client = _get_client()
    try:
        resp = client.get(
            "/check_cache",
            params={"cache_key": f"eq.{cache_key}", "select": "result"},
        )
        if _is_empty_response(resp):
            return None
        if resp.status_code >= 400:
            _log_error("get_cache", resp)
            return None
        rows = _safe_json(resp)
        if not rows:
            return None
        return rows[0].get("result")
    except httpx.HTTPError as exc:
        log.warning("[supabase] get_cache request failed: %s", exc)
        return None


def set_cache(cache_key: str, mode: str, result: dict, ttl_seconds: int = 86400) -> None:
    """Store verdict in check_cache with 24h expiry. Uses upsert on cache_key."""
    client = _get_client()
    try:
        expires_at = _now_iso()
        resp = client.post(
            "/check_cache",
            json={
                "cache_key": cache_key,
                "mode": mode,
                "result": result,
                "expires_at": expires_at,
            },
            headers={"Prefer": "resolution=merge-duplicates"},
        )
        if resp.status_code >= 400:
            _log_error("set_cache", resp)
    except httpx.HTTPError as exc:
        log.warning("[supabase] set_cache request failed: %s", exc)


def exact_lookup_bad_indicators(kind: str, value: str) -> dict | None:
    """Exact lookup in bad_indicators table (lowercase, trimmed)."""
    client = _get_client()
    try:
        norm = value.strip().lower()
        resp = client.get(
            "/bad_indicators",
            params={
                "kind": f"eq.{kind}",
                "value": f"eq.{norm}",
                "active": "eq.true",
                "select": "category,confidence,source,source_url",
                "limit": "1",
            },
        )
        if _is_empty_response(resp):
            return None
        if resp.status_code >= 400:
            log.warning("[supabase] exact_lookup_bad_indicators failed: status=%s", resp.status_code)
            return None
        rows = _safe_json(resp)
        return rows[0] if rows else None
    except httpx.HTTPError as exc:
        log.warning("[supabase] exact_lookup_bad_indicators request failed: %s", exc)
        return None


def exact_lookup_known_apps(package_name: str) -> dict | None:
    """Exact lookup in known_apps table."""
    client = _get_client()
    try:
        resp = client.get(
            "/known_apps",
            params={
                "package_name": f"eq.{package_name}",
                "select": "app_name,developer,official_signer_sha256,category,is_official,risk_notes,source_url,last_verified",
                "limit": "1",
            },
        )
        if _is_empty_response(resp):
            return None
        if resp.status_code >= 400:
            log.warning("[supabase] exact_lookup_known_apps failed: status=%s", resp.status_code)
            return None
        rows = _safe_json(resp)
        return rows[0] if rows else None
    except httpx.HTTPError as exc:
        log.warning("[supabase] exact_lookup_known_apps request failed: %s", exc)
        return None


def set_telegram_mode(user_id_hash: str, mode: str) -> bool:
    """Set Telegram user mode with 10-min expiry. Returns True on success."""
    client = _get_client()
    try:
        resp = client.post(
            "/rpc/set_telegram_mode",
            json={"p_user_id_hash": user_id_hash, "p_mode": mode},
        )
        if resp.status_code >= 400:
            log.warning("[supabase] set_telegram_mode failed: status=%s", resp.status_code)
            return False
        log.debug("[supabase] set_telegram_mode ok")
        return True
    except httpx.HTTPError as exc:
        log.warning("[supabase] set_telegram_mode request failed: %s", exc)
        return False


def get_telegram_mode(user_id_hash: str) -> str | None:
    """Get Telegram user mode if not expired."""
    client = _get_client()
    try:
        resp = client.post(
            "/rpc/get_telegram_mode",
            json={"p_user_id_hash": user_id_hash},
        )
        if _is_empty_response(resp):
            log.debug("[supabase] get_telegram_mode found=False")
            return None
        if resp.status_code >= 400:
            log.warning("[supabase] get_telegram_mode failed: status=%s", resp.status_code)
            return None
        result = _safe_json(resp)
        # Handle both scalar string ("scam_check") and array (["scam_check"])
        if isinstance(result, list):
            result = result[0] if result else None
        found = result is not None and result != ""
        log.debug("[supabase] get_telegram_mode found=%s", found)
        return result if found else None
    except httpx.HTTPError as exc:
        log.warning("[supabase] get_telegram_mode request failed: %s", exc)
        return None


def clear_telegram_mode(user_id_hash: str) -> None:
    """Clear Telegram user mode."""
    client = _get_client()
    try:
        resp = client.post(
            "/rpc/clear_telegram_mode",
            json={"p_user_id_hash": user_id_hash},
        )
        if resp.status_code >= 400:
            log.warning("[supabase] clear_telegram_mode failed: status=%s", resp.status_code)
    except httpx.HTTPError as exc:
        log.warning("[supabase] clear_telegram_mode request failed: %s", exc)


def _set_client_for_test(client: httpx.Client | None) -> None:
    global _client
    _client = client