# Claude's review of the San Fran Jado backend (PR #6) — 2026-11-16

Reviewer: Claude. Method: read all server, worker and front-end code; ran ChatGPT's 15 backend tests; started the real server in a disposable copy with an isolated runtime folder and exercised it over HTTP and through the worker CLI; ran the full browser suite; watched the live app approve a campaign. **No real campaign was approved, nothing was sent to Metricool or TikTok, and the owner's `.runtime` was not touched.**

## Verdict
The backend is sound for what it claims: a local, loopback-only approval queue with a worker hand-off. It is **not** an automatic posting system. The decisive step (worker uploads to Metricool and TikTok publishes) has never been run, so "the agents work together" is true only for the queue, the claim and the receipt. Everything past that is unverified.

## Verified working
- 15 original backend tests pass; all pass after my changes (23 total, including 8 new).
- Real HTTP behaviour: single-instance lock; loopback-only; foreign Origin, missing Origin and wrong content type rejected; worker routes need the session token; bad JSON gives 400; video byte ranges work; blocked paths return 404.
- Approve is idempotent (one slot reserved); wrong revision refused; double claim refused; an old claim id cannot acknowledge a new claim; `not_sent` returns the job to the queue; a receipt without the provider id in its evidence becomes `uncertain`; an `uncertain` job cannot be re-claimed or sent back.
- Restart: an interrupted `publishing` job becomes `uncertain` (never silently retried); the lock file recovers; state persists.
- Import validation: wrong account, missing research, non-https source, and a path-traversal media reference are all rejected.
- Live app (served by the real server): quota chip shows 20/20, video loads, clicking Approve queues the exact revision, counter drops to 19/20.

## Problems found and fixed in this PR
1. **Windows path-traversal gap (security).** The static file guard split paths on `/` only. On Windows, `/src/x\..\..\.runtime\worker-session.json` resolves into `.runtime`, which would expose the worker credential. Reproduced by simulating Node's Windows path rules. Low risk (loopback, host check, no CORS) but real. Fixed with `server/static-guard.mjs` (rejects backslashes and dot segments, re-checks the resolved path), tested with both POSIX and Windows rules.
2. **Staff panes were wiped.** `11-workflow.js` replaced the right pane of Bilal, James, Sam and Kian with campaign records, which removed James's slide viewer, Sam's posting queue, Kian's research and Bilal's playbook. They are now two tabs: "Their work" and "Campaign records". The illustrated-post desk (35 posts) is renamed "Illustrated posts (upload by hand)" instead of "older drafts".
3. **Owner-desk badge** counted only photo reviews; it now counts those plus illustrated posts waiting.
4. **Phone layout broken.** The longer title, the quota chip and the weather button pushed the header over the Person/Work tabs at 390 px. The chip is compact on phones and the staff view starts lower.
5. **AI label was not enforced.** The worker prompt says to set the AI-generated label, but a receipt could confirm a schedule without it. A receipt for a campaign whose provenance says AI-generated (or `aiDisclosure: true`) is now rejected unless it includes `disclosures: {aiGenerated: true}`. Illustrated campaigns set `aiDisclosure: false`.
6. **Misleading wording.** "Approve & publish" only queues a job; it is now "Approve & queue for posting". Illustrated images no longer get the alt text "AI-staged photograph".
7. **`localhost` rejected.** The server only accepted `127.0.0.1`; it now also accepts `localhost` (still loopback, still host-checked).
8. **Test isolation.** `SEAJADO_RUNTIME` points the server and the worker CLI at another runtime folder, so tests never touch real state. New `tests/server.test.mjs` covers the HTTP layer.

## Not verified (cannot be, from this environment)
- Any real Metricool upload or TikTok publication. Claude has no Metricool connector and cannot reach the owner's loopback server. The first real upload must be run by the ChatGPT worker for an owner-approved job.
- The 6 p.m. heartbeat has not been observed running.
- The 20-post balance is a local estimate, not a live Metricool feed.
- Windows behaviour was checked by simulation only.

## Content quality: honest assessment
**The ChatGPT campaign ("For the corner you keep coming back to")** — strengths: three believable product images (studio, cozy room, macro of the label), a clear hook, correct scent notes, an honest "AI-staged product imagery" line in the caption, and the right disclosure reminders. Weaknesses:
- The label in the images shows wording we have not verified on the real jar ("HAND-MADE", "240G / 8.5 OZ", the "early spring garden in morning mist" tagline) and the wick looks like a flat wood chip, not a bamboo wick. **Check these against the real candle before posting.** AI renders can invent label details, and a mismatch is a trust and compliance risk.
- 9 seconds, three static holds, no motion, no audio, small text in the top-left corner: it reads as a slideshow turned into video, not native TikTok.
- All AI imagery of an AI reference photo: nothing here is a real photograph of the product.
- The research is two official brand pages with no performance data. It does not use our playbook (care education, tea trend, comment-prompting hooks, tagged links), so "research-backed" overstates it.

**Sales path:** neither campaign has a measured path to a sale yet. The caption names the domain but nothing ties a view to an order. Use a tagged link in the bio per post (see `research/playbook-v1.md`), log results in the tracker, and judge by saves, clicks and orders, not views.

**Volume:** Metricool's 20 posts a month is about 5 a week on one account. That is enough to learn from, not enough for "mass posting". Hand uploads of the illustrated posts on other accounts have no such cap.

## What I added so the two systems feed each other
Three review candidates built from the playbook, each with sources, a hypothesis and a measurement plan: `room-decor-illustrated-v1` (the owner's own proven theme), `tea-order-quiz-v1` (tea trend plus comment-prompting hook), `candle-tunnel-v1` (candle-care education). They are 15-second videos from original illustrations, `aiDisclosure: false`, and import as `review` only. Rebuild with `node tools/render-candidates.cjs` (needs Playwright and ffmpeg). Import with `node tools/worker-job.mjs import candidates/<id>.json`. Nothing is approved.

## Recommended next steps
1. Owner reviews the four candidates and approves at most one or two to test (volume is limited; learn which format wins).
2. Verify the real label and wick before any AI-photo post goes live.
3. Run one real Metricool upload for an approved job, with the AI label set where required, and record a truthful receipt.
4. Put a tagged link per post in the bio and feed results into the tracker.
5. After a week of real results, decide what to repeat.
