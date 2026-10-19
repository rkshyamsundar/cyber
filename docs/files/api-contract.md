# API Contract

Base URL: `VITE_API_BASE_URL` (default `http://localhost:8000`). All bodies are JSON. Change this file in the same PR as any shape change.

## GET /api/health
Response `200`: `{ "status": "ok" }`

## GET /api/stats
Counters since server start (shown on Home as demo-server counts, not population statistics).
Response `200`: `{ "messages_checked": 0, "apps_scanned": 0, "reports_submitted": 0 }`

## POST /api/check
Request:
```json
{ "text": "string (optional)", "url": "string (optional)" }
```
At least one of `text` or `url` is required. Max `text` length 5000 chars.

Response `200`:
```json
{
  "verdict": "safe | suspicious | scam",
  "score": 0,
  "scam_type": "phishing | digital_arrest | malicious_app | other | unknown",
  "reasons": [
    { "code": "AUTHORITY_IMPERSONATION", "label": "Claims to be a government officer", "evidence": "matched text" }
  ],
  "link_flags": ["shortened_url", "ip_host", "no_https", "lookalike_domain"],
  "advice": "Plain-language next step",
  "explanation": "Optional LLM explanation or null"
}
```

## POST /api/scan-app
Request:
```json
{ "app_name": "string (optional)", "permissions": ["READ_SMS", "BIND_ACCESSIBILITY_SERVICE"] }
```
`permissions` required, 1-50 items.

Response `200`:
```json
{
  "risk": "low | medium | high",
  "score": 0,
  "flagged": [
    { "permission": "READ_SMS", "severity": "high", "why": "Can read OTP messages" }
  ],
  "summary": "Plain-language verdict"
}
```

## Errors (all endpoints)
Status `400` or `422`:
```json
{ "error": "invalid_input", "message": "Human-readable message" }
```

## Stretch (do not build before Phase 4 exits)
- `POST /api/reports` `{ "kind": "number|link|app", "value": "string", "note": "string?" }` -> `201 { "id": "string" }`
- `GET /api/reports?query=string` -> `{ "results": [...], "count": 0 }`
- `GET /api/reports/trending` -> `{ "items": [{ "kind": "string", "value": "string", "count": 0 }] }`

## Sample Fixtures (use for mocks and tests)
- Scam: "This is CBI. A case is registered against you. Stay on the video call and transfer Rs 50,000 for verification. Do not tell anyone."
- Safe: "Your order has shipped and will arrive Thursday."
- App sample: `{ "app_name": "Super Flashlight", "permissions": ["READ_SMS","BIND_ACCESSIBILITY_SERVICE","SYSTEM_ALERT_WINDOW"] }` -> expected `high`
