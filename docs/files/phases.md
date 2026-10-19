# Phases (24-hour assumption)

Rule: a phase is done only when its **exit criterion** passes. Do not start stretch work before Phase 4 exits.

| # | Hours | Deliverable | Exit criterion |
|---|---|---|---|
| 0 | 0-2 | Repo, Vite React app, Tailwind with palette tokens, routes for all MVP pages, FastAPI skeleton | `npm run dev` and `uvicorn` both run; `curl localhost:8000/api/health` returns `{"status":"ok"}`; all nav routes render a placeholder |
| 1 | 2-7 | Scam Checker: scoring engine + endpoint + UI | `POST /api/check` returns valid JSON for 3 sample inputs (scam, suspicious, safe); UI shows verdict, score, reasons; "Try an example" works |
| 2 | 7-11 | App Scanner: scoring + endpoint + permission X-ray UI | `POST /api/scan-app` returns High for the fake-flashlight sample and Low for a normal sample; UI highlights flagged permissions |
| 3 | 11-16 | 3D scroll Home: R3F scene + GSAP ScrollTrigger across 4 sections + Simple Mode | Scrolling top to bottom animates camera through 4 sections at 30+ fps; Simple Mode toggle removes the canvas and the page stays fully usable |
| 4 | 16-19 | Report & Help + About/Impact content; emergency button on all pages | "Already paid" checklist and reporting steps render; About page shows PO5, PO6, SDG 16 mapping; emergency button visible everywhere |
| S | 16-19 (only if 0-4 exit early) | Stretch, in order: Awareness Hub, Scam Radar, Family Shield, language switcher | Each stretch item is merged only if it does not break the MVP demo path |
| 5 | 19-21 | Integration, performance pass, bug fixes, deploy or local run script | Full demo path runs end to end; no console errors on demo path; Lighthouse/perf sanity check done. **FEATURE FREEZE at hour 21** |
| 6 | 21-24 | Demo rehearsal x3, backup video, pitch finalized, submission | 3 clean rehearsals; backup video recorded; submission uploaded |

## Cut order if time runs short
1. Stretch features
2. Extra 3D sections (keep hero + threat + one tool scene)
3. LLM explanation (keep rule-based)
4. Never cut: Scam Checker, App Scanner, Report & Help, Simple Mode
