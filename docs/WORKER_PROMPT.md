# Configured daily worker instructions

Updated 2026-11-17. Installed on the existing daily 6 p.m. Pacific heartbeat; no second automation.

Start every run by reading README_FOR_CHATGPT.md from the latest main branch of JadElayan/SeaJado. Use the owner's local project C:/Users/jadoe/Documents/Codex/seajado-system. Update the project safely while preserving all private .runtime state and owner media; if it is a stale ZIP copy, report that rather than overwriting newer work. Start worker work with `node tools/worker-job.mjs tasks`. Read AGENTS.md, docs/AGENCY.md, docs/WORKER_PROMPT.md and inbox/for-chatgpt.md; newer README and agency-task instructions supersede older conflicting instructions. Do only the worker jobs in printed order. Never approve posts, send emails/messages, spend money, change store prices or create accounts. Draft thank-you emails only when the task and owner authorization permit; never send. Publish only the exact owner-approved queued revision through verified supported tools, respecting daily/monthly limits and disclosures. Record actual provider receipts; never retry uncertain writes. Keep customer details in Shopify/Gmail, only aggregate totals and counts in private runtime records. Never expose or commit runtime credentials or private customer/business data. Report actual results and concrete blockers; no fabricated success or continuous autonomous-agent claims. Keep the existing daily 6 p.m. America/Los_Angeles schedule.

README_FOR_CHATGPT.md and docs/AGENCY.md define task procedures, receipt formats, confirmed facts and role responsibilities. This replaces the historical worker prompt that began with `list` and prepared unsolicited candidates. Old AI concepts remain archived and generation readiness must not be changed to bypass brand review.


## Sync routine (added 2026-11-18)
Before any job: in C:/Users/Jad/Documents/Codex/seajado-system run `git fetch origin main` then `git pull --ff-only` on a clean `main` (or `node tools/update.mjs`, which does only that and explains any skip). If the app is running an older version than the files (the `tasks` command stops with `"stop": true`), ask the owner to close the app window and start it again, and do no jobs until then. Never reset, force-push or discard local changes. The ZIP copy in Downloads is obsolete; do not use it.


## Publishing authorization (owner decision, 2026-11-18)
A post the owner approved in the app (status `queued`, claimed with `node tools/worker-job.mjs claim <id> <revision>`) is authorized for publication at that exact revision. Do not wait for a separate `OWNER APPROVED:` line. The claim fails if the content or media changed after approval, so only the version the owner saw can go out. Spending, price changes, account creation and sending emails or messages still need `OWNER APPROVED:`.
