# PRD: Cyber Security Awareness Platform (working title: CyberSafe)

> Agents: read `memory.md`, `prd.md`, `rules.md` before any major change. Read `architecture.md` and `api-contract.md` before technical changes.

## Meta
- **Topic:** Cyber Security Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications
- **Program Outcomes:** PO5 (Modern Tool Usage), PO6 (The Engineer and Society). *Assumed standard engineering definitions; confirm against your syllabus.*
- **SDG:** 16 (Peace, Justice and Strong Institutions)
- **Assumptions:** 24-hour build, team of 3-4. Adjust `phases.md` if different.

## Problem
- Phishing, "digital arrest" scams (fake police/CBI/customs officers on video calls demanding money), and malicious apps cause large financial and emotional harm, especially to people with low digital literacy.
- Victims act under fear and urgency. Existing awareness is passive (posters, forwarded videos) and arrives after the damage.
- People have no quick way to ask "is this message / link / app safe?" and no clear guide for what to do after being scammed.

## Users
| User | Need |
|---|---|
| General smartphone users | Instant check of a suspicious message, link, or app |
| Elderly / low-literacy users | Simple, large-text, multilingual interface |
| Family members | Be alerted and help before a payment is made |
| Victims | Know exactly what to do in the first minutes after paying |

## Solution
A web platform with a 3D, scroll-driven storytelling front end (threat -> detection -> protection -> action) wrapped around functional detection and help tools:
- **Scam Checker:** paste text/URL, get Safe / Suspicious / Scam with plain-language reasons.
- **App Scanner:** check an app's permissions and get a risk verdict.
- **Report & Help:** step-by-step reporting and "I already paid" emergency checklist.
- Stretch: Awareness Hub, Scam Radar, Family Shield, multilingual/voice.

## User Journey
1. User lands on Home, scrolls through the 3D story (what the three threats are).
2. User gets a suspicious message -> opens Scam Checker -> pastes it -> sees verdict + reasons + advice.
3. User is unsure about an app -> App Scanner -> enters permissions -> sees red-flag permissions.
4. If scammed -> Report & Help -> follows emergency steps and reporting guide.
5. Low-end device or accessibility need -> toggles **Simple Mode** (no 3D, large text).

## MVP (must build)
1. Home with 3D scroll story + Simple Mode toggle
2. Scam Checker (rule-based scoring; optional LLM explanation)
3. App Scanner (permission-based scoring)
4. Report & Help (static guided content)
5. About / Impact (PO5, PO6, SDG 16 mapping)

## Stretch (only after MVP exit criteria)
Awareness Hub (static content), Scam Radar (in-memory reports), Family Shield (mock alert), language switcher.

## Functional Requirements
- FR-1: Scam Checker accepts text and/or URL and returns verdict, score, scam type, reasons, advice.
- FR-2: Scam Checker detects at least: urgency, authority impersonation, secrecy/isolation demands, payment demands, suspicious link patterns.
- FR-3: App Scanner accepts a permission list (and optional app name) and returns risk level and flagged permissions with explanations.
- FR-4: Home scroll animation drives camera/objects across at least 4 sections.
- FR-5: Simple Mode disables 3D and heavy animation site-wide and persists for the session.
- FR-6: Report & Help presents reporting steps and an "already paid" checklist.
- FR-7: Every tool page has one-click "Try an example" sample inputs.
- FR-8: Emergency button visible on every page, linking to Report & Help.

## Non-Functional Requirements
- Tools respond in under 2 s (rule-based path).
- 3D scene targets 30+ fps on a mid-range laptop; low-poly assets only.
- Respect `prefers-reduced-motion`; text contrast meets WCAG AA (see palette notes in `architecture.md`).
- No user messages stored by default; no secrets in repo.
- Works on latest Chrome/Edge; usable on mobile width.

## Success Criteria
- Scam Checker correctly classifies at least 8/10 prepared scam samples and 8/10 benign samples (test set in `tasks.md`).
- App Scanner flags the prepared "fake flashlight" sample as High risk and a normal app as Low.
- Full demo path (`demo.md`) runs 3 times in a row without error.
- Simple Mode works on all MVP pages.
- PO5, PO6, SDG 16 mappings are explicit on the About page and in the pitch.

## Out of Scope
- Scam training / simulator / resilience scores / badges / progress tracking (explicitly removed)
- Real-time call interception or call recording analysis
- Direct police/bank API integration (mention as future scope only)
- Native mobile app
- Real APK malware analysis beyond permission/metadata checks (APK upload is stretch)
- User accounts and authentication

## Risks
| Risk | Mitigation |
|---|---|
| 3D scene too heavy / buggy | Low-poly, lightweight effects, Simple Mode fallback, freeze 3D scope early |
| Detection accuracy overclaimed | Present as "risk indicators", not guarantees; show reasons; test on sample set |
| LLM API unavailable at demo | Rule-based path must work standalone |
| Scope creep into stretch features | Gate stretch behind MVP exit criteria (`phases.md`) |
| Helpline/portal details outdated | Verify links and numbers before demo day |

## Open Questions
- Actual hackathon duration and team size (24h / 3-4 assumed)?
- Is PO5/PO6 numbering per your institution's syllabus as assumed?
- Which languages beyond English (Hindi, Kannada)?
- Is a deployed URL required, or is a local demo enough?
