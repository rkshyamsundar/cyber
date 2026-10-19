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
- [ ] P0 FE: ScamChecker page, VerdictCard, "Try an example" buttons
- [ ] P0 Content: 10 scam + 10 benign test samples (in `/backend/tests/samples.json`)
- [ ] P1 BE: optional LLM explanation with graceful fallback

## Phase 2 (7-11h) App Scanner
- [ ] P0 BE: permission severity map + combination rule
- [ ] P0 BE: `/api/scan-app` per contract
- [ ] P0 FE: AppScanner page with permission picker and PermissionXray view
- [ ] P1 FE: plain-language explanation per permission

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
- [ ] P2 Language switcher (Hindi/Kannada strings)

## Phase 5 (19-21h)
- [ ] P0 Integration run of full demo path
- [ ] P0 Console errors cleared, perf sanity check
- [ ] P0 Deploy or local run script + README
- [ ] **Feature freeze at hour 21**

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
