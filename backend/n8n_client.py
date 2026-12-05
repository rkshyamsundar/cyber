"""n8n webhook client for AI-powered scam checks."""

import httpx

from config import settings


class N8NUnavailable(Exception):
    pass


async def scan_with_n8n(message: str) -> dict:
    """Call n8n webhook for AI check.
    Returns the raw n8n response as dict.
    Raises N8NUnavailable on config missing, request failure, non-200 status, or invalid JSON.
    """
    webhook_url = settings.n8n_webhook_url
    api_key = settings.n8n_api_key

    if not webhook_url or not api_key:
        raise N8NUnavailable("n8n not configured")

    webhook_url = webhook_url.strip()
    api_key = api_key.strip()

    headers = {
        "x-api-key": api_key,
        "ngrok-skip-browser-warning": "true",
        "Content-Type": "application/json",
    }

    payload = {"message": message}

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(webhook_url, json=payload, headers=headers)
    except httpx.HTTPError:
        raise N8NUnavailable("n8n request failed")

    if resp.status_code != 200:
        raise N8NUnavailable("n8n non-200 response")

    try:
        return resp.json()
    except Exception:
        raise N8NUnavailable("n8n invalid JSON")


def to_check_response(d: dict) -> dict | None:
    """Convert n8n reply to CheckResponse shape.
    Returns None if verdict (lowercased) not in safe/suspicious/scam.
    """
    if not d or not isinstance(d, dict):
        return None

    verdict = str(d.get("verdict", "")).strip().lower()
    if verdict not in ("safe", "suspicious", "scam"):
        return None

    score = d.get("score")
    try:
        score = int(score)
    except (TypeError, ValueError):
        score = 0
    score = max(0, min(100, score))

    reasons_raw = d.get("reasons")
    reasons = []
    if isinstance(reasons_raw, list):
        for r in reasons_raw[:5]:
            if isinstance(r, str) and r.strip():
                reasons.append({"code": "AI_REASON", "label": r.strip()[:200], "evidence": ""})

    scam_type = "unknown" if verdict == "safe" else "other"
    advice = str(d.get("advice", "")).strip()

    return {
        "verdict": verdict,
        "score": score,
        "scam_type": scam_type,
        "reasons": reasons,
        "link_flags": [],
        "advice": advice,
        "explanation": None,
        "urls_found": [],
        "highlights": [],
        "degraded": False,
    }