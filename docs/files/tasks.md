# Tasks

Priority: **P0** = MVP, **P1** = important, **P2** = stretch. Roles: **FE/3D**, **BE/Detection**, **Content/Docs**. Assign real names at kickoff.

## Phase 0 (0-2h)
- [ ] P0 BE: FastAPI skeleton + `/api/health`
- [ ] P0 FE: Vite + Tailwind + tokens.css + router with all MVP routes
- [ ] P0 FE: Navbar, Emergency button, Simple Mode toggle (state only)
- [ ] P0 ALL: `.env.example`, git repo, branch rules

## Phase 1 (2-7h) Scam Checker
- [ ] P0 BE: patterns + weighted scoring + verdict thresholds
- [ ] P0 BE: URL heuristics (shortener, IP host, no HTTPS, lookalike)
- [ ] P0 BE: `/api/check` per contract
- [x] P0 FE: ScamChecker page, VerdictCard, "Try an example" buttons
- [ ] P0 Content: 10 scam + 10 benign test samples (in `/backend/tests/samples.json`)
- [ ] P1 BE: optional LLM explanation with graceful fallback

### Scam Checker hardening (frontend complete, backend pending)
- [x] FE: deterministic contract-shaped mock + `VITE_USE_MOCK` switch
- [x] FE: resilient client (10s timeout, abort, friendly 4xx/5xx/413/429 copy)
- [x] FE: URL extraction, paste normalization, merged link field
- [x] FE: Paste / Check Link / Upload Screenshot tabs, editable OCR text
- [x] FE: per-link breakdown, highlights, degraded note, copy summary, report prefill
- [x] FE: QR scan tab behind `VITE_FF_QR` (on-device `BarcodeDetector`)
- [x] FE: Hindi result copy behind `VITE_FF_HINDI`
- [x] FE: in-memory last-5 verdict strip behind `VITE_FF_HISTORY`
- [x] FE: 44px checker targets + light/dark contrast fixes
- [x] FE: Vitest/RTL suite (43 tests) and baseline snapshot
- [ ] BE: implement `/api/check/screenshot` OCR + contract fields per `backend-handoff.md`

## Phase 2 (7-11h) App Scanner
- [ ] P0 BE: permission severity map + combination rule
- [ ] P0 BE: `/api/scan-app` per contract
- [ ] P0 FE: AppScanner page with permission picker and PermissionXray view
- [ ] P1 FE: plain-language explanation per permission

### App Scanner hardening (in progress, frontend mock-safe)
- [x] FE: shared risk engine (`lib/appRisk.js`) with legacy High/Medium/Low adapter and Safe/Suspicious/Dangerous verdicts
- [x] FE: 18-permission knowledge file with English/Hindi what/why copy
- [x] FE: baseline snapshots for empty state and Super Flashlight result (57 tests)
- [x] FE: contract-shaped APK/lookup mocks + client functions (12s APK timeout, 50 MB 413 copy)
- [x] FE: contract sections for `/api/scan-app/apk`, `/api/scan-app/lookup`, shared `AppScanResult` (69 tests)
- [x] FE: sub-tabs shell keeping permission analyzer as default (71 tests)
- [x] FE: Upload APK tab (drag/drop, 50 MB validation, loading/error/retry) + shared result panel (79 tests)
- [x] FE: Check by name/package tab (fake-app package/signer mismatch; 83 tests)
- [ ] FE: Hindi labels for app-scanner tabs/result copy
- [ ] FE: accessibility pass and bundle report

## Phase 3 (11-16h) 3D Scroll
- [ ] P0 FE/3D: R3F hero scene (shield + floating threats)
- [ ] P0 FE/3D: ScrollTrigger timeline across 4 sections
- [ ] P0 FE/3D: Simple Mode removes canvas, static fallback layout
- [ ] P0 FE/3D: reduced-motion support
- [ ] P1 FE/3D: perf pass (dispose, low-poly, DPR cap)

## Phase 4 (16-19h) Content pages
- [ ] P0 Content: Report & Help steps + "already paid" checklist (verify portal URL and helpline number)
- [ ] P0 Content: About / Impact with PO5, PO6, SDG 16 mapping
- [ ] P0 FE: Emergency button on every page

## Stretch (only if Phases 0-4 exit)
- [ ] P2 Awareness Hub (static real-vs-fake cards)
- [ ] P2 Scam Radar (in-memory reports + search)
- [ ] P2 Family Shield (mock alert)
- [ ] P2 Language switcher (Hindi/Kannada strings) — Hindi result copy shipped behind `VITE_FF_HINDI`; full UI/Kannada pending

## Phase 5 (19-21h)
- [ ] P0 Integration run of full demo path
- [ ] P0 Console errors cleared, perf sanity check
- [ ] P0 Deploy or local run script + README
- [ ] **Feature freeze at hour 21**

## Phase 5b — Bank Helpline & Step 3 Guide (new)
- [ ] P0 FE: Create `frontend/src/data/bankHelplines.placeholder.json` with bank names/aliases, `helpline_247: null`, and placeholder schema
- [ ] P0 FE: Add `getBankHelplines()` to API client (`frontend/src/api.js`); mock returns placeholder; document `GET /api/banks/helplines` in `api-contract.md`
- [ ] P0 FE: Build bank search UI with type-ahead fuzzy matching on name/aliases, keyboard/screen-reader support, "My bank isn't listed" manual entry; show friendly "number will appear here" state when `helpline_247` is null; Call button disabled with fallback copy
- [ ] P0 FE: Define dataset schema in `docs/bank-dataset-spec.md`; add validation script `scripts/validateBankData.js`
- [ ] P0 FE: Tests use fixture data with fake numbers ("000 0000 0000", marked FIXTURE); test Call button, tel: links, search, no-number state, manual "not listed" entry, validation script
- [ ] P0 FE: Step 3 ("File on the government portal") opens with step-by-step guide first; scam-type picker tailors hints; "Open cybercrime.gov.in" button after guide; copy-ready answers panel; `src/data/portalGuide.json` for portal wording
- [ ] P0 FE: Safety copy ("Never call a number from a message or an ad. Use the number on your card or this list.") preserved; "verified on <date>" and source link shown only when fields exist
- [ ] P0 Docs: Update `docs/tasks.md`, `docs/memory.md`, `docs/backend-handoff.md` with new items
- [ ] P0 BE: Bank helpline dataset pending from project owner; wire in via `GET /api/banks/helplines` or replace placeholder, then run validation script

## Phase 6 (21-24h)
- [ ] P0 Rehearse demo x3, record backup video
- [ ] P0 Finalize pitch, submission

## Verification checklist
- [ ] Scam Checker: at least 8/10 scam and 8/10 benign samples correct
- [ ] App Scanner: fake flashlight = High, normal app = Low
- [ ] Simple Mode works on every MVP page
- [ ] Works with backend LLM key absent
- [ ] Contrast check on cream/teal/burgundy combinations
- [ ] Mobile width renders usable layout

## Parking Lot (ideas, not scheduled)
- Real-time call interception, police/bank integration, mobile app, APK upload analysis
