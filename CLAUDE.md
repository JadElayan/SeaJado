# Claude instructions

Follow `AGENTS.md` (shared rules) and `CLAUDE_HANDOFF.md` (project brief and business facts).

- App source is in `src/` (plain scripts, no framework). Edit `src/`, then run `python3 tools/bundle.py` to rebuild the single-file `meiya-office.html` that the owner double-clicks.
- Test in a real browser: `node tests/office.test.cjs` (pre-installed Playwright/Chromium).
- Research files are in `research/`; model tiers and the multi-chat plan are in `docs/models-and-chats.md`.
- Record every change in `CHANGELOG.md`.
