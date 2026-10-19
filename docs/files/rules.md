# Team Working Rules

(These are our internal rules, not the hackathon's official rules.)

## Scope
- MVP list in `prd.md` is the contract. New ideas go to a "Parking Lot" section in `tasks.md`, not into code.
- Scam training/simulator is out of scope. Do not rebuild it.
- Stretch work starts only after Phase 4 exit criteria pass.

## Communication
- One team chat. Post "starting X" and "done X" for each task.
- Blocked for more than 20 minutes -> say so immediately.
- 10-minute sync at each phase boundary.

## Git
- `main` is always demo-able. Never push broken code to `main`.
- Branches: `feat/<name>`, `fix/<name>`. Small PRs, merged within the phase.
- Commit often with clear messages. Pull/rebase before pushing.
- No force-push to `main`.

## Coding Conventions
- Frontend: React + Vite, Tailwind, colors only via CSS variables (see `architecture.md`).
- Backend: FastAPI, Pydantic models matching `api-contract.md` exactly.
- Any change to an API shape must update `api-contract.md` in the same PR.
- Keep files small and named by feature (`ScamChecker.jsx`, `scoring.py`).

## AI Usage
- AI agents must read `memory.md`, `prd.md`, `rules.md` first; `architecture.md` and `api-contract.md` before technical edits.
- Use the relevant agent skills per task (see `memory.md` skills table). Do not load 3D/animation skills for non-3D work.
- Humans review all AI-generated code before merge. Run it before committing.
- Never paste secrets into prompts.
- Update `memory.md` after each phase.

## Secrets
- Real values only in `.env` (git-ignored). Document variable names in `.env.example`.
- Never commit API keys, tokens, or private data. Rotate immediately if leaked.

## Integration
- Frontend and backend integrate against `api-contract.md`. Mock the API first, swap to real once the endpoint passes its exit criterion.
- Verify integration at every phase exit, not only at the end.

## Feature Freeze
- **Hour 21:** no new features. Only bug fixes, performance, content, and demo prep.

## Demo Protection
- Demo path in `demo.md` is protected: any change touching it needs a full re-run of the path.
- Keep "Try an example" buttons and pre-filled samples working.
- Rule-based detection must work with no internet; LLM features must fail gracefully.
- Keep a recorded backup video and a Simple Mode fallback ready.
- Freeze dependency versions after Phase 3 (`package-lock.json`, `requirements.txt`).
