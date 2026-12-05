# Memory (current state)

> Agents: read this file, `prd.md`, `rules.md` first. Read `architecture.md` and `api-contract.md` before technical changes. Keep this file current; do not turn it into a log.

**Last updated:** 2026-10-20 (App Scanner tabs + Upload APK + name/package lookup)

## Current Status
Scam Checker frontend hardened against the updated contract and demo-safe with a deterministic mock (`VITE_USE_MOCK=true`). App Scanner now has shared risk data, sub-tabs, APK upload, name/package lookup, fake-app mismatch checks, and a shared result panel. Backend runs `/api/check` plus a live Google Play name/package lookup (`/api/scan-app/lookup`); APK upload remains mock-only. All 85 frontend tests pass; production build succeeds.

## Project in One Line
Kavach Scam Shield — "Trust Nothing. Verify Everything." Web platform with scroll-driven glass-ribbon 3D plus working Scam Checker, App Scanner, and Report tools for phishing, digital arrest scams, and malicious apps. PO5, PO6, SDG 16.

## Working Features
- Nav: Home / Tools dropdown (Scam Checker, Digital Arrest Trainer, App Safety Scanner, Pause & Protect, Report a Scam) / Scam Radar / Learn / Emergency Help (scrolls to `/#emergency`), mobile menu, Simple Mode toggle.
- Home sections A–G: hero H1 "Trust Nothing. Verify Everything.", checker entry + 7-module editorial grid, How it works (3 steps), Awareness (real server counters via `GET /api/stats`, demo-labelled patterns), Emergency (1930 + cybercrime.gov.in, non-filing disclaimer), footer.
- Scam Checker: shared `ScamCheckerTool.jsx`; Paste / Check Link / Upload Screenshot tabs (plus flagged QR), examples, skeleton/error/empty states, highlights, per-link breakdown, degraded note, copy summary, report prefill, retry, clear. Defaults to mock; switch to real API with `VITE_USE_MOCK=false`. Verdicts Safe-looking / Suspicious / Dangerous / Unable to determine; Home and routes unchanged.
- Checker extras (flags): `VITE_FF_HINDI` (Hindi verdict/reasons/advice), `VITE_FF_QR` (on-device QR scan), `VITE_FF_HISTORY` (in-memory last 5 verdicts, no message bodies; default on).
- Trainer (2 branching scenarios + score), App Scanner (permission-based demo analysis; "Super Flashlight" sample → High 70/100; shared `appRisk.js`; 18-permission EN/HI knowledge; `scanApk`/`lookupApp` client + mocks; accessible sub-tabs; Upload APK with drag/drop, 50 MB validation, abort/retry; name/package lookup with fake-app package/signer mismatch; shared result panel), Pause & Protect (60s timer), Report Scam (form, timeline, preview, .txt download, "I already paid" checklist, non-submission disclaimer; `/report-help` aliases it).
- Scam Radar (categories + guidance/demo-labelled entries + filter + empty state), Learn (3 guides + 5-question quiz with badges), About (identity, limitations, PO5/PO6/SDG16, copy-to-clipboard feedback at `#feedback`).
- 3D: `HomeScene.jsx` glass-ribbon sculpture (custom ribbon geometry, physical transmission material, drei Lightformer env), scroll pose scrub in `Home.jsx` via `sculptureState.js`; removed old threat world + `camState.js`.
- Fallbacks verified: no-WebGL / reduced-motion → Simple Mode (scene + grain off); reveals reversible; no console errors on any route.

## In Progress
- App Scanner Step 8: Hindi labels for the new panels, then accessibility and bundle pass.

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
- `frontend/src/components/checker/*` (Tabs, ScreenshotUpload, QrTab, ResultPanel, HistoryStrip)
- `frontend/src/{api.js,hooks/useScamCheck.js,lib/{mock,urls,flags,i18n,appRisk}.js}`
- `frontend/src/data/permissions.json` (18 permissions, EN/HI what/why)
- `frontend/src/pages/*.jsx` (Home + 10 module/utility pages, NotFound in App)
- `docs/files/backend-handoff.md` (backend contract + pending work)
- `frontend/src/scene/{HomeScene.jsx,sculptureState.js}`
- `backend/main.py`, `backend/detection/` (unchanged this phase)
- Docs: `docs/files/*.md`

## Known Issues
- oxlint warnings (pre-existing style): `set-state-in-effect` in Navbar/ScrollProgress, `only-export-components` in ThemeContext/SimpleModeContext.
- Production bundle ~554 kB (179 kB gzip); lazy result panel 21 kB (6.26 kB gzip), `mock` 8.89 kB, `appMock` 7.44 kB. Chunk-size warning is informational.
- Real backend lacks screenshot OCR and `degraded`/`highlights`/`urls_found`; set `VITE_USE_MOCK=false` only after `backend-handoff.md` is implemented.
- Real backend has no `/api/scan-app/apk`; APK demo responses are labelled sample data (`sample_data: true`). Name/package lookup queries Google Play live and never claims an installed-copy or signer match.
- QR relies on browser `BarcodeDetector`; unsupported browsers get friendly paste/upload fallback.
- Checker history is in-memory only and clears on refresh; no message bodies are stored.
- Hindi translation covers verdict, type, reasons, advice, actions and link flags; surrounding UI stays English.
- `demo.md` script still says "shield in 3D" — sculpture is now a glass ribbon; update when demo video is re-recorded.
- Bank helpline data is a placeholder; `helpline_247` is `null` for all entries until the backend dataset is connected. Search UI is built on the placeholder; real data drops in via `GET /api/banks/helplines` with no frontend code changes.
- Step 3 ("File on the government portal") now shows a step-by-step guide before the "Open portal" button; scam-type picker tailors hints; portal wording is in `src/data/portalGuide.json`; "verified on <date>" and source link shown only when data fields exist.

## Fallbacks
- No 3D / weak device / reduced motion → Simple Mode (auto-on, toggle persists in sessionStorage `cybersafe:simple-mode`)
- No LLM / no internet → rule-based explanations only
- Live demo failure → recorded backup video

## Next Actions
1. App Scanner: add Hindi labels and the accessibility/bundle pass.
2. Backend: implement `docs/files/backend-handoff.md` (screenshot OCR and app-scan endpoints), then verify with `VITE_USE_MOCK=false`.
3. Optional: fix oxlint warnings; lazy-load HomeScene/QrTab for bundle size.
4. Re-record demo video against current UI; refresh `demo.md` timings.

## AI Instructions
- Stay within MVP scope. Put new ideas in the Parking Lot in `tasks.md`.
- Match `api-contract.md` exactly; update it with any API change.
- Never commit secrets; use `.env` and `.env.example`.
- Always build a reduced-motion / Simple Mode fallback for any animation.
- Update this file at the end of each phase.
