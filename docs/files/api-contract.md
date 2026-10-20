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
  "explanation": "Optional LLM explanation or null",
  "degraded": false,
  "highlights": [
    { "start": 0, "end": 12, "kind": "reason", "label": "Claims to be a government officer" },
    { "start": 20, "end": 40, "kind": "link", "label": "Link in the message" }
  ],
  "urls_found": [
    {
      "url": "http://sbi-kyc.xyz/login",
      "domain": "sbi-kyc.xyz",
      "imitates": "SBI",
      "domain_age_days": null,
      "shortened": false,
      "redirects": [],
      "https": false,
      "flags": ["lookalike_domain", "suspicious_tld", "no_https"],
      "reason": "The domain copies SBI's name but is not sbi.co.in. It is not encrypted (no https)."
    }
  ]
}
```

Field notes:
- `degraded` is `true` when online enrichment (domain age, redirect chain) could not run; the UI then says the result is based on the message itself.
- `highlights` are character offsets into the submitted `text`. Clients must ignore out-of-range or overlapping entries. `kind` is `reason` or `link`. If omitted, the client highlights matched `reasons[].evidence` and URLs itself.
- `urls_found` contains one entry per deduplicated URL, including URLs extracted from `text` and the optional `url` field. `domain_age_days` may be `null` ("age unknown"). `redirects` lists known hops; empty means none known.
- `verdict: "scam"` is displayed as **Dangerous** in the UI. The wire value stays `scam` for backward compatibility.

## POST /api/check/screenshot
`multipart/form-data` with one file field named `file`.

Allowed: `image/png`, `image/jpeg`; max 5 MB. The image is processed for text extraction only and must not be stored or logged.

Response `200`:
```json
{ "text": "extracted text (<= 5000 chars)", "degraded": false, "engine": "ocr" }
```

If no text is found, return `400` with `{ "error": "no_text", "code": "NO_TEXT_FOUND", "message": "Please paste the text instead." }`.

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
Status `400`, `413`, `422` or `5xx`:
```json
{ "error": "invalid_input", "code": "TEXT_TOO_LONG", "message": "Human-readable message" }
```
`code` is optional and machine-readable. `message` is safe to show to a person and must never contain a stack trace or internal detail. Clients show their own friendly copy for `5xx` and keep the user's input.

## Stretch (do not build before Phase 4 exits)
- `POST /api/reports` `{ "kind": "number|link|app", "value": "string", "note": "string?" }` -> `201 { "id": "string" }`
- `GET /api/reports?query=string` -> `{ "results": [...], "count": 0 }`
- `GET /api/reports/trending` -> `{ "items": [{ "kind": "string", "value": "string", "count": 0 }] }`

## Sample Fixtures (use for mocks and tests)
- Scam: "This is CBI. A case is registered against you. Stay on the video call and transfer Rs 50,000 for verification. Do not tell anyone."
- Safe: "Your order has shipped and will arrive Thursday."
- App sample: `{ "app_name": "Super Flashlight", "permissions": ["READ_SMS","BIND_ACCESSIBILITY_SERVICE","SYSTEM_ALERT_WINDOW"] }` -> expected `high`
