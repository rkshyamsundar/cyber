# Memory (current state)

> Agents: read this file, `prd.md`, `rules.md` first. Read `architecture.md` and `api-contract.md` before technical changes. Keep this file current; do not turn it into a log.

**Last updated:** 2026-10-18 (redesign phase complete, browser-validated)

## Current Status
Full "Kavach Scam Shield" redesign implemented and browser-validated. Backend untouched (contract stable, 12 tests passing). Remaining: none blocking; optional polish items in Known Issues.

## Project in One Line
Kavach Scam Shield — "Trust Nothing. Verify Everything." Web platform with scroll-driven glass-ribbon 3D plus working Scam Checker, App Scanner, and Report tools for phishing, digital arrest scams, and malicious apps. PO5, PO6, SDG 16.

## Working Features
- Nav: Home / Tools dropdown (Scam Checker, Digital Arrest Trainer, App Safety Scanner, Pause & Protect, Report a Scam) / Scam Radar / Learn / Emergency Help (scrolls to `/#emergency`), mobile menu, Simple Mode toggle.
- Home sections A–G: hero H1 "Trust Nothing. Verify Everything.", checker entry + 7-module editorial grid, How it works (3 steps), Awareness (real server counters via `GET /api/stats`, demo-labelled patterns), Emergency (1930 + cybercrime.gov.in, non-filing disclaimer), footer.
- Scam Checker: shared `ScamCheckerTool.jsx`; examples (digital arrest → Dangerous/100), form, skeleton/error/empty states; verdicts Safe-looking / Suspicious / Dangerous / Unable to determine; logic & routes unchanged.
- Trainer (2 branching scenarios + score), App Scanner (permission-based demo analysis; "Super Flashlight" sample → High 70/100), Pause & Protect (60s timer), Report Scam (form, timeline, preview, .txt download, "I already paid" checklist, non-submission disclaimer; `/report-help` aliases it).
- Scam Radar (categories + guidance/demo-labelled entries + filter + empty state), Learn (3 guides + 5-question quiz with badges), About (identity, limitations, PO5/PO6/SDG16, copy-to-clipboard feedback at `#feedback`).
- 3D: `HomeScene.jsx` glass-ribbon sculpture (custom ribbon geometry, physical transmission material, drei Lightformer env), scroll pose scrub in `Home.jsx` via `sculptureState.js`; removed old threat world + `camState.js`.
- Fallbacks verified: no-WebGL / reduced-motion → Simple Mode (scene + grain off); reveals reversible; no console errors on any route.

## In Progress
None.

## Blocked
None.

## Locked Decisions
- Brand: **Kavach Scam Shield**; H1 "Trust Nothing. Verify Everything."
- Palette: forest `#0f3d3a` (bg), burgundy `#6c151e` (danger), cream `#f5dabf` (text/surfaces), amber `#d9a441` (suspicious accent only). Never burgundy text on cream; base CSS must stay in `@layer base` (unlayered `a{color:inherit}` previously beat Tailwind utilities).
- Fonts (local @fontsource): Fraunces (display), Manrope (body), JetBrains Mono (meta).
- All 7 modules have real pages; no dead links; everything non-working is honestly labelled (demo / demonstration / no live feed).
- Stats caption: demo-server counts, never population statistics. Radar entries: official-guidance vs demonstration labels.
- Detection rule-based; risk indicators not guarantees; Simple Mode fallback mandatory for any animation.
- Stack: React + Vite, R3F, GSAP ScrollTrigger, Tailwind v4, FastAPI. No Babylon/PlayCanvas.
- Demo flow protected (demo.md): example buttons, scanner sample, `/report-help` checklist, Simple Mode, About.

## Important Paths
- `frontend/src/styles/tokens.css` (design system, `@layer base` fix), `frontend/src/App.jsx` (routes/grain), `frontend/src/{main.jsx,index.html}`
- `frontend/src/components/{Navbar,SimpleModeToggle,EmergencyButton,Footer,VerdictCard,ScamCheckerTool}.jsx`
- `frontend/src/pages/*.jsx` (Home + 10 module/utility pages, NotFound in App)
- `frontend/src/scene/{HomeScene.jsx,sculptureState.js}`
- `backend/main.py`, `backend/detection/` (unchanged this phase)
- Docs: `docs/files/*.md`

## Known Issues
- oxlint warnings (pre-existing style): `set-state-in-effect` in Navbar/Home, `only-export-components` in SimpleModeContext.
- Single JS bundle ~1.4 MB (three/drei) — code-split with `React.lazy` if load time matters.
- `demo.md` script still says "shield in 3D" — sculpture is now a glass ribbon; update when demo video is re-recorded.
- Chunk-size warning on build is informational only.

## Fallbacks
- No 3D / weak device / reduced motion → Simple Mode (auto-on, toggle persists in sessionStorage `cybersafe:simple-mode`)
- No LLM / no internet → rule-based explanations only
- Live demo failure → recorded backup video

## Next Actions
1. Optional: fix oxlint warnings; lazy-load HomeScene for bundle size.
2. Re-record demo video against current UI; refresh `demo.md` timings.

## AI Instructions
- Stay within MVP scope. Put new ideas in the Parking Lot in `tasks.md`.
- Match `api-contract.md` exactly; update it with any API change.
- Never commit secrets; use `.env` and `.env.example`.
- Always build a reduced-motion / Simple Mode fallback for any animation.
- Update this file at the end of each phase.
