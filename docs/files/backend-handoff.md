# Backend Handoff — Scam Checker + App Scanner

The frontend is complete against the contract in `api-contract.md` and runs on a deterministic mock by default. Set `VITE_USE_MOCK=false` only after the items below are implemented.

## Already supported by the frontend
- `POST /api/check` with `{ text?, url? }` (at least one required, text max 5000).
- Response fields: `verdict`, `score`, `scam_type`, `reasons[]`, `link_flags[]`, `advice`, `explanation`, `degraded`, `highlights[]`, `urls_found[]`.
- `POST /api/check/screenshot` multipart field `file` (PNG/JPG, max 5 MB).
- Friendly client errors for `400`, `413`, `422`, `429`, `5xx`, timeouts and network failure.
- Out-of-range/overlapping highlights are ignored; missing highlights fall back to `reasons[].evidence` and extracted URLs.

## Pending backend work
1. **`degraded`** — `true` when online enrichment (domain age, redirects) could not run. Never fail the whole check for enrichment; return the rule-based result.
2. **`highlights`** — character offsets into the submitted `text`, `kind: "reason" | "link"`. Offsets must be within `text.length`; non-overlapping preferred.
3. **`urls_found`** — one deduplicated entry per URL found in `text` and the optional `url` field. Include `domain`, `imitates`, `domain_age_days` (nullable), `shortened`, `redirects`, `https`, `flags`, `reason`.
4. **`POST /api/check/screenshot`** — OCR only; do not store or log the image. Cap returned text at 5000 characters. If no text, return `400` with `code: "NO_TEXT_FOUND"` and a safe message.
5. Keep `verdict` wire values exactly `safe | suspicious | scam`. The UI maps `scam` to **Dangerous**.

## App Scanner (pending backend work)
The frontend has contract-shaped mock functions for APK upload and name/package lookup. Set `VITE_USE_MOCK=false` only after these exist:
1. **`POST /api/scan-app/apk`** — `multipart/form-data` field `file`, `.apk` only, max 50 MB. Reject `.xapk`/split APKs with `code: "SPLIT_APK_UNSUPPORTED"`. Do not store or log uploads. The client aborts at 12 seconds.
2. **`POST /api/scan-app/lookup`** — `{ "query": "app name or package" }` (1-200 chars); return the shared `AppScanResult` or `404 APP_NOT_FOUND`. A lookup cannot verify the installed copy.
3. Return the shared result fields per `api-contract.md`: `mode`, `app`, `verdict`, `score`, `summary`, `reasons`, `permissions`, `checks`, `fake_app`, `hashes`, `degraded`, `needs_verification`, `sample_data`.
4. **Fake-app evidence** — compare expected/detected package and signer; only set `fake_app.status: "mismatch"` when there is real evidence. Use `null` for unavailable fingerprints, never invented values.
5. **Hash lookup** — `known_clean` only for an authoritative clean result; otherwise `unknown` with `known_malware: null`. Never claim a live malware scan.
6. Permission severity is high/medium only; the frontend adds bilingual explanations from `src/data/permissions.json`.

## Error shape
```json
{ "error": "invalid_input", "code": "TEXT_TOO_LONG", "message": "Human-readable message" }
```
`message` must be short, safe to display, and free of stack traces. The frontend prefers `code`, then `error`, then `HTTP_<status>`.

## Bank helpline dataset pending from the project owner; wire it in via GET /api/banks/helplines or replace the placeholder file, then run the validation script.

## Acceptance checks
- `{ "text": "This is CBI. A case is registered against you. Stay on the video call and transfer Rs 50,000 for verification. Do not tell anyone." }` -> `verdict: "scam"`, high score, digital-arrest reasons.
- `{ "text": "SBI KYC ALERT: Your account will be blocked. Update KYC immediately at sbi-kyc.xyz/login" }` -> `suspicious` or `scam`, with `urls_found` entry for `sbi-kyc.xyz`.
- Safe sample: `"Your order has shipped and will arrive Thursday."` -> `safe`, low score, no link flags.
- Screenshot of a message returns text and `degraded: false`; a blank image returns the no-text error.
- Enrichment outage still returns a result with `degraded: true`.

## Frontend switch and flags
```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000
VITE_FF_HINDI=false
VITE_FF_QR=false
VITE_FF_HISTORY=true
```
Hindi/QR/history are presentation-only and need no backend changes. QR decoding happens on-device; the backend never receives the QR image.

## Verification
```bash
cd frontend
npx vitest run     # 83 tests
npm run lint
npm run build
```
