# IsItAScam? — frontend

Scroll-driven marketing site + tool suite for IsItAScam?, built with
React 19, Vite, Tailwind v4 and GSAP (ScrollTrigger + Lenis).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle
npm run lint     # oxlint
```

## Art direction

Light-first (Bone) with a single inverted Ink band for emergency + footer.
The palette lives in `src/styles/tokens.css`:

| Token      | Meaning               | Light     | Dark / `.band-inverse` |
| ---------- | --------------------- | --------- | ---------------------- |
| `--bg`     | page base             | Bone      | Ink `#0e0f1a`          |
| `--surface`| cards                 | Warm stone| `#161824`              |
| `--ink`    | text                  | Ink       | Bone `#f2efe9`         |
| `--brand`  | Electric Ultramarine  | `#2b3bff` | `#2b3bff`              |
| `--accent-2`| Signal Orange (sparing)| `#ff5a1f`| `#ff7a45`              |

Two local "band" classes re-map those tokens for their subtree, so any
utility inside a band keeps correct contrast in both themes:

- `.band-stone` — warm inset section (Safety tools).
- `.band-inverse` — the one dark, dramatic band (Emergency, footer strip).

Theme is set on `<html data-theme>`; the default is **light**. Dark mode is
still available via the navbar toggle (stored in `localStorage`).
Flip the default in `index.html` (the inline script + `data-theme` attribute).

## Motion

All animation is gated by `!simpleMode` (from `SimpleModeContext`, auto-on
under `prefers-reduced-motion`) and every setup lives inside
`useGSAP({ scope })`, so it reverts on unmount.

The homepage is a sequence of sections, each owning its own GSAP setup:

| Section        | File                          | Signature move                    |
| -------------- | ----------------------------- | --------------------------------- |
| Hero           | `sections/Hero.jsx`           | masked word intro + scroll scrub  |
| Marquee        | `sections/Marquee.jsx`        | velocity-reactive skew + speed    |
| How it works   | `sections/HowItWorks.jsx`     | pinned #1, steps light up         |
| Safety tools   | `sections/ToolsRail.jsx`      | pinned horizontal card rail       |
| Impact         | `sections/Impact.jsx`         | quote split, counters, SVG draw   |
| Emergency      | `sections/Emergency.jsx`      | pinned #2, rounded curtain        |
| Finale         | `sections/Finale.jsx`         | oversized line + magnetic CTA     |

Shared bits:

- `src/lib/scroll.js` — Lenis singleton, GSAP ticker sync, ScrollTrigger
  registration, `resetScroll` / `scrollToTarget`.
- `src/lib/split.js` — `splitWords()` (no club plugins, no SplitText).

### Tweaking

- **Timings / easings:** `src/sections/data.js` holds the shared `EASE`
  map; each section's timeline holds its own durations.
- **Pin distance:** the `end:` value on the pinned ScrollTriggers in
  `HowItWorks.jsx` / `ToolsRail.jsx` / `Emergency.jsx`.
- **Palette:** `src/styles/tokens.css` (`:root` and `.band-*`).
- **Copy:** `src/sections/data.js` (homepage) and each section's JSX.

## Accessibility & fallbacks

Base state is always visible — GSAP only uses `.from(..., immediateRender:
false)` and split words are wrapped at runtime, so content stays readable if
JS fails. Horizontal rail becomes a native snap-scroller and pins are dropped
below `lg`. Reduced motion turns every section into a static layout.
