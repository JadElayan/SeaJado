# Claude instructions

Follow `AGENTS.md`: start every task with its **sync routine**. Then read `README_FOR_CLAUDE.md` and `docs/AGENCY.md`. `CLAUDE_HANDOFF.md` is history only.

- App source is in `src/` (plain scripts, no framework). Edit `src/`, then run `node tools/bundle.mjs` (or `python3 tools/bundle.py`) to rebuild the single-file `meiya-office.html` that the owner double-clicks.
- Test: `node --test tests/agency.test.mjs tests/workflow.test.mjs tests/server.test.mjs tests/image-jobs.test.mjs tests/update.test.mjs`, then in a real browser `node tests/office.test.cjs` (pre-installed Playwright/Chromium).
- Research files are in `research/`; model tiers and the multi-chat plan are in `docs/models-and-chats.md`.
- Record every change in `CHANGELOG.md`.
- **Always merge your change to main** (owner's standing instruction, 2026-11-18): open the PR, run all tests, squash-merge it yourself, and re-test `main`. Don't ask the owner first. The limits are in `AGENTS.md`, sync routine step 7.
