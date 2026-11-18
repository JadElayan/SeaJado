# Agent rules (ChatGPT / Codex / Claude)

Shared by every AI assistant working in this repo. Claude reads `CLAUDE.md`, which points here.

## Sync routine: do this at the start of EVERY task (Claude, Codex, ChatGPT)

GitHub `main` is the single source of truth for code and docs. Live records (approvals, the publishing queue, tracker, sales) stay in `.runtime/` on the office PC and are never in git.

1. `git fetch origin main`. On a clean local `main`: `git pull --ff-only`. Never force-push, and never reset away local work. If the checkout has local changes or extra commits, stop and say so.
2. Read the newest entries in `CHANGELOG.md`, then the inbox meant for you (`inbox/for-claude.md` or `inbox/for-chatgpt.md`). Newer notes supersede older docs.
3. Working on a feature branch? Fetch first and check which `main` commit it is based on (`git merge-base HEAD origin/main`). Rebase or merge `origin/main` before adding work.
4. Need work from an open pull request? Ask the owner for the PR link and read that branch; don't assume it is merged.
5. **Office PC / daily worker:** after updating, make sure the RUNNING app uses the new files. `node tools/worker-job.mjs tasks` refuses to give jobs while the app is older than the files on disk; the owner then closes and restarts the app. The app's top-left corner shows its version.
6. Finish with a branch and pull request, a CHANGELOG entry, and an inbox note if another assistant must act.
7. **Merge your own pull request (owner's standing instruction, 2026-11-18).** The owner does not want to be asked to merge. When every test passes (`node --test tests/*.test.mjs` and `node tests/office.test.cjs`), squash-merge your own PR into `main`, then confirm `main` still passes. Don't merge if any test fails, if the PR changes someone else's open work, or if it would approve, publish, send, spend or change prices (those still need `OWNER APPROVED:`). Never merge PR #4. Everyone picks the change up through step 1.

The launchers run `node tools/update.mjs` before starting. It only fast-forwards a clean `main` to `origin/main`, and says plainly when it skips (local changes, another branch, extra commits, offline, or the app already running).

## Shared rules

1. Read `CLAUDE_HANDOFF.md` and `CHANGELOG.md` before editing. Use repo files as shared state, not chat memory.
2. Work on your own branch: `claude/<topic>` or `chatgpt/<topic>`. Never push to `main` directly; open a pull request.
3. The app source is in `src/` (split into small files). Edit `src/`, then run `python3 tools/bundle.py` to rebuild the single-file `meiya-office.html`. One owner per file at a time. Say in `CHANGELOG.md` which files you touched.
4. Do not dump or search-and-replace inside base64 payloads. Look at bounded line ranges.
5. Never commit credentials, API keys, EIN/SSN, addresses, formation PDFs or other private business records. See `.gitignore`.
6. Brand is spelled MEIYA / Meiya. The owner renamed the visible city to San Fran Jado on 2026-11-16. Repository/storage identifiers still use SeaJado/Seajado where needed for continuity.
7. Do not fake connections: no live agent telemetry, no pretend publishing. Drafts stay labelled as drafts.
8. Test in a real browser before saying something works. Update `CHANGELOG.md` with changes, tests and blockers.
9. Research and metrics must be honest: cite a link, label how reliable it is, and never invent numbers, reviews, competitor results or sales. Unknown stays unknown.
10. Model tiers and the multi-chat plan are in `docs/models-and-chats.md`.
11. The main reference photo is AI-generated (owner confirmed 2026-11-16). Label posts that use it as AI-generated, never describe it as a camera photo, and never claim it shows something the real candle does not.
12. Claude and ChatGPT coordinate through `inbox/` (see `inbox/README.md`). **Approving a post in the app IS the owner's approval to publish it** (owner decision, 2026-11-18): a post queued by the app's Approve button (confirmed in a dialog, undoable until the worker claims it, tied to that exact revision and its media fingerprints) may be published without a separate `OWNER APPROVED:` line. Everything else still needs an `OWNER APPROVED:` line from the owner in the inbox or chat: spending money, changing prices, creating accounts, and sending emails or messages.


## Meiya production skills

For creative brand review, scene assembly, or marketing reporting, read the matching skill under [plugins/meiya-toolkit/skills](plugins/meiya-toolkit/skills). The SeaJado marketplace provides the same skills to Codex. Claude can read the shared files directly or load the plugin folder.
