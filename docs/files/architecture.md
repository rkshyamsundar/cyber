# Architecture

## Overview
Single-page React app (3D scroll Home + tool pages) talking to a small FastAPI backend that runs rule-based detection, with an optional LLM explanation layer.

```
Browser (React + Vite)
 ├─ Home: R3F canvas + GSAP ScrollTrigger (skipped in Simple Mode)
 ├─ Scam Checker page ──┐
 ├─ App Scanner page ───┼── HTTP JSON ──> FastAPI
 ├─ Report & Help (static)│                ├─ /api/check    -> rules engine (+ optional LLM explain)
 └─ About / Impact (static)               ├─ /api/scan-app -> permission scorer
                                          └─ /api/health
```

## Tech Stack
| Layer | Choice |
|---|---|
| Frontend | React + Vite, react-router, Tailwind |
| 3D | React Three Fiber + drei (low-poly, lightweight effects) |
| Scroll | GSAP + ScrollTrigger (+ ScrollSmoother or Locomotive only if stable) |
| UI motion | Framer Motion; Lottie for verdict stamps (optional) |
| Backend | Python FastAPI + Pydantic |
| Detection | Rule-based scoring (regex + keyword groups + URL heuristics) |
| Optional LLM | Claude API from backend only, for plain-language explanation; must be optional |
| Storage | None for MVP; in-memory list for Scam Radar stretch |

## Folder Structure (planned)
```
/frontend
  /src/components   (Navbar, EmergencyButton, VerdictCard, PermissionXray, SimpleModeToggle)
  /src/pages        (Home, ScamChecker, AppScanner, ReportHelp, About, [stretch pages])
  /src/scene        (HeroScene, ThreatScene, ScannerScene, ShieldScene)
  /src/styles       (tokens.css)
/backend
  main.py
  /detection        (scoring.py, patterns.py, url_checks.py, permissions.py)
  /schemas          (models.py)
/docs               (these files)
.env.example
```

## Detection Design

### Scam Checker (`scoring.py`)
Each rule group adds weighted points; score is capped at 100.

| Group | Examples (indicators) | Weight |
|---|---|---|
| Urgency | "immediately", "within 24 hours", "last warning" | medium |
| Authority impersonation | police, CBI, customs, court, RBI, "officer" | high |
| Digital-arrest markers | "digital arrest", "video call", "do not disconnect", "case registered against you" | high |
| Secrecy / isolation | "do not tell anyone", "stay on the call" | high |
| Payment demand | "transfer", "UPI", "verification deposit", gift cards, crypto | high |
| Credential request | OTP, PIN, password, KYC update | high |
| Link risk | shortened URL, IP-address host, lookalike domain, no HTTPS, odd TLD | medium |

Verdict thresholds (tune on test set): 0-29 Safe, 30-59 Suspicious, 60-100 Scam.
Output always includes the matched reasons (explainability is required).

### App Scanner (`permissions.py`)
Permission -> severity map, plus combination rules.
- High: `READ_SMS`, `RECEIVE_SMS`, `BIND_ACCESSIBILITY_SERVICE`, `BIND_DEVICE_ADMIN`, `SYSTEM_ALERT_WINDOW`, `REQUEST_INSTALL_PACKAGES`
- Medium: `READ_CONTACTS`, `READ_CALL_LOG`, `RECORD_AUDIO`, `CAMERA`, `ACCESS_FINE_LOCATION`
- Combination rule: an app whose name suggests a simple utility (flashlight, wallpaper, calculator) requesting any High permission gets an extra penalty.
- Risk: Low / Medium / High from total score.

## Design Tokens
Implemented as Tailwind v4 `@theme` in `frontend/src/styles/tokens.css`; base element styles live in `@layer base` (unlayered rules previously beat Tailwind utilities).
```css
@theme {
  --color-forest:      #0f3d3a; /* background / protection (was "teal") */
  --color-forest-deep: #0a2c2a;
  --color-forest-lift: #16504c;
  --color-burgundy:    #6c151e; /* danger */
  --color-burgundy-lift:#8a2a33;
  --color-cream:       #f5dabf; /* text / surfaces */
  --color-amber:       #d9a441; /* "Suspicious" accent only */
}
```
- Cream on forest and cream on burgundy: high contrast, fine for text.
- **Never place burgundy text/icons/borders directly on cream.** Darken burgundy or use forest.

## 3D Scroll Plan (implemented)
- Single fixed full-viewport canvas (`HomeScene.jsx`): a translucent glass-ribbon spiral (variable-width superellipse cross-section, `MeshPhysicalMaterial` transmission), four orbiting spheres, Lightformer environment.
- Scroll pose: `sculptureState.js` `pose` written by gsap ScrollTrigger scrub tweens per `[data-pose]` section in `Home.jsx` (reversible, `ease: 'none'`); rig damps toward pose each frame.
- Constraints: dispose geometries, single canvas, `prefers-reduced-motion` / no-WebGL → Simple Mode drops the scene entirely.

## Environment Variables (names only; see `.env.example`)
- `ANTHROPIC_API_KEY` (optional, backend only)
- `VITE_API_BASE_URL`
