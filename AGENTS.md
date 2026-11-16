# Agent rules (ChatGPT / Codex / Claude)

Shared by every AI assistant working in this repo. Claude reads `CLAUDE.md`, which points here.

1. Read `CLAUDE_HANDOFF.md` and `CHANGELOG.md` before editing. Use repo files as shared state, not chat memory.
2. Work on your own branch: `claude/<topic>` or `chatgpt/<topic>`. Never push to `main` directly; open a pull request.
3. The app source is in `src/` (split into small files). Edit `src/`, then run `python3 tools/bundle.py` to rebuild the single-file `meiya-office.html`. One owner per file at a time. Say in `CHANGELOG.md` which files you touched.
4. Do not dump or search-and-replace inside base64 payloads. Look at bounded line ranges.
5. Never commit credentials, API keys, EIN/SSN, addresses, formation PDFs or other private business records. See `.gitignore`.
6. Brand is spelled MEIYA / Meiya. City is Seajado.
7. Do not fake connections: no live agent telemetry, no pretend publishing. Drafts stay labelled as drafts.
8. Test in a real browser before saying something works. Update `CHANGELOG.md` with changes, tests and blockers.
9. Research and metrics must be honest: cite a link, label how reliable it is, and never invent numbers, reviews, competitor results or sales. Unknown stays unknown.
10. Model tiers and the multi-chat plan are in `docs/models-and-chats.md`.
