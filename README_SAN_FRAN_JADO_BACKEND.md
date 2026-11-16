# San Fran Jado: complete Claude / ChatGPT backend handoff

Updated November 16, 2026, America/Los_Angeles. Read this before reviewing or continuing the implementation. This document distinguishes implemented local behavior, tested behavior and the unverified external publishing step.

## 1. What the owner asked for

The business is Meiya Candle Studio, https://meiyacandlestudio.com. The virtual city is now **San Fran Jado**. Its GitHub repository is still `JadElayan/SeaJado`; the repository and internal storage identifiers were deliberately not renamed.

The owner wants a pixel-art office where each character has a useful marketing responsibility, campaign research actually shapes the creative, green flowing lines show handoffs, the owner's desk shows finished posts, and Approve ultimately leads to TikTok publication. The owner selected **@matchastudy56** as the first account and accepted a **maximum of 20 posts per month** on the current Metricool plan. Five earlier proposed accounts remain unverified; do not make them a prerequisite or pretend they exist.

The owner explicitly selected this connection route: **use the existing Metricool connection through a ChatGPT worker; publishing waits for the worker to run.** This is asynchronous, not a direct website-to-Metricool integration. Do not silently purchase Advanced, create a new account, change prices or buy ads.

## 2. Exact current status

Implemented locally:

- The city title, page title, accessible canvas description and welcome dialogue say San Fran Jado.
- The owner's Campaigns tab shows an actual photographic campaign, the finished video, caption, source links, observed research, creative decisions, test hypothesis and image provenance.
- A top-left Metricool posts-remaining indicator displays a verified baseline minus this desk's reserved slots. It explicitly identifies the baseline as stale/not live.
- The local server stores campaign revisions, feedback, approval state, worker claims and events durably on disk.
- Approve queues the exact reviewed revision and reserves a monthly slot. It does not mark the post published.
- A trusted local worker command can list jobs, claim a queued revision, import a new review candidate, and record the actual provider result.
- A worker claim checks that caption, campaign metadata and media bytes have not changed since approval.
- The server prevents duplicate claims and repeated submission after an uncertain result.
- A queued post can be withdrawn with Send back before the worker claims it.
- Green lines replay saved source/brief/creative handoffs and real local workflow events. They do not prove autonomous models are currently executing.

Not verified or not implemented:

- **No successful end-to-end Metricool media upload or TikTok publication has been confirmed.** The previous browser upload stalled before a successful upload could be observed.
- No production website deployment was made. The app currently runs on the owner's computer.
- No real TikTok URL has been recorded by this implementation.
- No live Metricool quota API feed is wired to the website.
- No autonomous fleet of persistent AI processes is launched by the characters.
- No automatic live analytics or Shopify attribution pipeline exists in this app.
- No public internet authentication/multi-user deployment has been implemented. The local server must stay bound to loopback.

The distinction matters: the website-to-worker queue is implemented; the worker-to-Metricool publishing transaction still needs a successful real test with an owner-approved job.

## 3. Why this architecture

There are two separate kinds of Metricool access. The official help centre says Metricool's MCP/AI-client connection works on all plans, including Free. Direct programmatic API access is a separate product requiring Advanced or Custom. A connection inside ChatGPT does not put a reusable Metricool credential inside a standalone website.

Official references:

- https://help.metricool.com/mcp-limits-and-plan-requirements-h72jg
- https://help.metricool.com/mcp-vs-api-access-what-is-the-difference-5y3ib
- https://help.metricool.com/basic-guide-for-api-integration-r97af
- https://help.metricool.com/schedule-and-post-on-tiktok-bkepi

The owner chose to keep the current plan. Therefore:

```text
Owner clicks Approve in San Fran Jado
  → local server validates the exact revision and reserves one slot
  → durable job becomes QUEUED
  → a ChatGPT worker runs with the owner's existing Metricool connector
  → worker claims the job, then uploads/submits only that approved content
  → worker records a truthful provider receipt in the local server
  → desk shows SCHEDULED or PUBLISHED only when supported by actual evidence
```

This does not bypass Metricool plan restrictions. It uses the AI-client path the owner already connected. If the connector cannot perform a required operation, report the blocker. Do not substitute an undocumented HTTP endpoint, scrape credentials from the browser, or claim a public link exists because a scheduling request succeeded.

## 4. How to run and build

Local project folder in this ChatGPT workspace:

`C:/Users/jadoe/Documents/Codex/seajado-system`

From that folder:

```sh
node server/server.mjs
```

Default and current preview address: `http://127.0.0.1:4175/src/index.html#desk`. PORT can override the default. Open the URL printed by the server. The hash opens the owner's desk.

Run only one instance against a given `.runtime` folder. The server acquires `.runtime/server.lock` before loading/mutating state and rejects a second live instance. It can recover a stale lock only after checking that the recorded process no longer exists. It never kills another process. The in-process mutation queue then serializes operations within the running server. The random worker session changes at restart. An interrupted publishing claim becomes uncertain on restart; it is never silently requeued.

No third-party package installation is needed for the server or backend tests. It uses Node's built-in HTTP, crypto, filesystem and test modules. The development machine has a working Node runtime and FFmpeg. Its Python launcher did not execute successfully, so a Node equivalent of the existing bundler was added:

```sh
node tools/bundle.mjs
node --test tests/workflow.test.mjs
```

The original `python3 tools/bundle.py` remains available on machines with a working Python installation. Both approaches rebuild the script list and the portable `meiya-office.html` from `src/`. Edit source files, not encoded payloads inside the generated HTML.

The single HTML is a portable preview of the world. Its shared campaign actions still require the server; a file:// page does not magically get publishing access. GitHub stores source code and assets; merging a PR does not deploy or start the local server.

## 5. Files and responsibilities

| File | Responsibility |
|---|---|
| `src/index.html` | Page structure, renamed title/HUD and script list |
| `src/js/06-city.js` | Existing pixel city, renamed city comment |
| `src/js/07-office.js` | Existing staff/office; owner badge now counts active photo reviews |
| `src/js/10-nav.js` | Existing navigation and renamed welcome dialogue |
| `src/js/11-workflow.js` | New campaign desk, quota HUD, feedback/approval requests, source/brief panel and SVG handoff replay |
| `src/styles.css` | Original game styling plus workflow cards, video, photo strip, notices and green lines |
| `server/server.mjs` | Loopback HTTP service, static/media serving, ordinary browser routes and authenticated worker routes |
| `server/workflow.mjs` | Durable workflow state machine, serialized writes, quota reservations, import, claim and receipt logic |
| `server/seed.json` | One saved campaign and the historical verified quota baseline; used only on first run |
| `tools/worker-job.mjs` | Local worker CLI; reads its own runtime session credential without printing it |
| `tools/bundle.mjs` | Node version of the source bundler |
| `tests/workflow.test.mjs` | Backend tests with explicit fake providers and temporary files |
| `media/` | Three AI images and the actual finished MP4 |
| `.runtime/` | Ignored private local runtime state and worker session credential; never commit or serve |
| `inbox/for-claude.md` | Async handoff to Claude |

The legacy illustration catalogue, tracker and source files remain. They are older planning work and should not be presented as the accepted photographic campaign pipeline.

## 6. Runtime records and approval semantics

`.runtime/workflow.json` is the durable state store. It contains quota metadata, campaigns and events. `server/seed.json` is not rewritten every time the server starts. Changing a seed does not overwrite the owner's real state or feedback.

Important campaign fields:

- `id`, `revision`: stable campaign ID and monotonically increasing revision.
- `account`: restricted by import to @matchastudy56.
- `media`, `images`: filenames under the local media directory; traversal and arbitrary URLs are rejected for hashing/import.
- `caption`, `title`, `research`, `checks`, `brief`: reviewed content and evidence trail.
- `hypothesis`, `measurement`, `provenance`, `style`, `pillar`: marketing intent and factual context.
- `ready`: means the expected media and record exist; it is not proof of performance or pixel-perfect product accuracy.
- `approvedDigest`: SHA-256 fingerprint derived from reviewed metadata and the actual video/image bytes.
- `idempotencyKey`: derived from campaign ID, revision and approved digest. A worker must retain it when reasoning about duplicate requests; it does not prove Metricool supports an arbitrary idempotency header.
- `claimId`, `claimedAt`: one worker claim for that queued revision.
- `providerId`, `url`, `providerEvidence`, `publishedAt`: populated only from a supported provider receipt.

Statuses:

| Status | Meaning |
|---|---|
| `review` | Owner has not approved this revision |
| `queued` | Owner approved it; worker has not claimed it |
| `publishing` | A worker owns the job; no external success is implied |
| `scheduled` | Provider confirmed a schedule; it is not yet a verified published post |
| `published` | Worker supplied a provider ID and verified TikTok URL |
| `rework` | Owner requested changes; a higher revision must be imported and reviewed |
| `uncertain` | Submission may have happened; inspect Metricool before retrying |

Double-clicking approval or retrying the same approved ID does not create a second job. Worker claims only accept queued state. Send back cannot edit a job once publishing has started. Editing approved caption/media invalidates the next claim; do not work around that by editing the digest.

## 7. Local endpoints and security boundary

Browser routes:

- `GET /api/workflow`: current records and tracked allowance; no credential is returned.
- `POST /api/approve`: campaign ID and exact revision; queues the work in worker mode.
- `POST /api/feedback`: campaign ID and note; requests rework/withdraws queued work before claim.

Ordinary writes require the expected loopback Host, same Origin and JSON content type. Requests are size-limited. State changes are serialized and saved through a temporary file followed by rename.

Worker routes:

- `POST /api/worker/import`: imports a finished candidate as review, never automatically approved.
- `POST /api/worker/claim`: claims one queued ID/revision after the content fingerprint is rechecked.
- `POST /api/worker/receipt`: accepts a result only for an active matching claim.

These require a random server-created worker credential in a request header. The helper reads it from `.runtime/worker-session.json`. That file contains a local bridge credential, **not a Metricool API token**. Its value is never printed here, committed, exposed in HTML, or returned to a browser. Presence of that file does not grant access to any external service.

Static serving is restricted to src/, media/ and the bundled preview. Runtime files, dotfiles, configuration and source-control internals are not exposed. Media serving supports byte ranges for video playback. No cross-origin browser publishing proxy is implemented.

Do not expose this server publicly. A hosted version needs actual user authentication/authorization, durable hosted storage, proper secret management, HTTPS, job isolation and verified connector eligibility. None of those should be inferred from this loopback implementation.

## 8. Worker command sequence

Run from the project folder:

```sh
node tools/worker-job.mjs list
node tools/worker-job.mjs import path-to-campaign.json
node tools/worker-job.mjs claim campaign-id 2
node tools/worker-job.mjs receipt campaign-id path-to-receipt.json
```

`list` reports the quota record, a planning summary and jobs that need processing/reconciliation. It prints no local session credential. Imported media must already exist at safe media paths. Imports need the seed schema's fields, at least one source link, quality notes and the selected account. An existing queued/publishing/uncertain/scheduled/published campaign cannot be replaced by an import. A rework candidate requires a strictly higher revision.

Before claiming, the agent must verify it actually has a usable Metricool connection for the chosen account, usable media and remaining plan allowance. After claiming, it must avoid changing the reviewed content. Inspect the real provider queue before a potentially duplicate write. The locally computed fingerprint is not permission to invent a provider request schema.

After the real connector or supported browser action:

- Confirmed schedule: receipt status `scheduled`, actual provider ID and sanitized supporting evidence.
- Confirmed publication: status `published`, actual provider ID, sanitized supporting evidence and an actual HTTPS TikTok URL.
- No external write attempted: status `not_sent` with a concise factual reason; server puts the job back in queued state and keeps the reservation.
- A write was attempted but the result is unknown: report uncertainty. Do not use `not_sent` merely because the response timed out. The job remains uncertain and cannot be automatically claimed again.

The receipt JSON contains the claim ID returned by claim and a result object. Fixture IDs in tests are not real posts. A trusted worker is responsible for truthful evidence; simple string validation cannot independently prove an external post exists. Sanitize evidence so it never includes credentials or private business documents.

## 9. Timing, monthly limit and automation

The existing Codex heartbeat ID is `prepare-meiya-daily-tiktok-drafts`. It was successfully updated to **San Fran Jado marketing worker**, returning ACTIVE. Its schedule remains daily at 6 p.m. America/Los_Angeles. It now reads this README and the local queue, processes at most one owner-approved job per day through the existing connector when supported, records a truthful receipt, then prepares/imports a new review candidate if needed. No unattended run of this revised prompt has been observed. Do not create duplicate competing automations.

This route requires a worker run with local filesystem/server access and the connected Metricool tools. The desktop app/computer must be available for local work. An approval at noon may wait until the daily run. Approval does not wake a model process instantly, and the website alone cannot invoke ChatGPT's private tool connection.

The last observed Metricool calendar showed 0 used out of 20 on November 16. The HUD uses that baseline and subtracts queued, publishing, scheduled, published and uncertain reservations from this desk for the same Pacific calendar month. This is a conservative local planning balance, not an exact external provider balance. External manual posts and other apps require reconciliation. New month without a verified baseline becomes unknown; do not assume a fresh 20 silently. A queued reservation from a previous month cannot be claimed; withdraw it and review a new revision. Existing queued reservations already occupy a slot, so a zero unreserved remainder is not by itself a reason to reject those jobs if the actual provider allowance is still available.

No automatic reconciliation endpoint is implemented. Before changing the baseline, reconcile which provider posts are already represented by reservations to avoid double-counting. Keep an audit note. Never buy a plan upgrade or schedule more than the verified remaining allowance.

## 10. Creative and research workflow

Kian's responsibility: source URLs and precise observations. Bilal: translate those observations into a Meiya brief and a testable hypothesis. James: actual exported imagery/video with a short hook, caption and provenance. Owner: final review and approval. Sam: execute the approved provider transaction. Gabby: record verified results. Other desks remain existing planning/placeholder functions unless explicitly connected later.

This is a division of responsibilities represented in the UI, not a claim each desk is a persistent separate AI agent. Claude and ChatGPT coordinate through repository inbox files only when one runs. Browser-local storage, runtime files on another computer and uncommitted changes are not automatically visible to the other assistant.

The included campaign is “For the corner you keep coming back to.” Official Boy Smells pages pair product/fragrance information with a mood association; Salt & Stone combines product imagery with scent narrative and fragrance notes. The applied Meiya idea is an original reading-corner situation, followed by exact scent notes. No competitor asset or slogan was copied; no social views, conversion results or evidence of those brands using AI was invented.

The three included AI images are studio, room context and label/wick detail. The nine-second vertical MP4 holds each for three seconds with short text overlays. It was rendered with local FFmpeg. No music was added, so no audio-license claim is implied. Main brand and scent text are readable, but fine label artwork and lettering are not guaranteed pixel-exact. The original reference is also AI-generated, as confirmed by the owner in the repo. Do not call any of these camera photos or production footage.

Metricool's current official guidance says AI-generated disclosure is supported for TikTok videos rather than photo posts. The slideshow video format was chosen to allow proper disclosure. A real worker must set AI-generated and own-brand commercial disclosure; do not just omit labels because a photo route lacks the control.

Brand constraints: four active candle scents only; exclude archived Bamboo & Orchard Pear, wrong NORKA labels and the hand-held AI image. Keep current prices, use the website CTA until TikTok Shop is verified live, do not invent testimonials, origin claims, discounts, ingredients or benefits. Fragrance notes are not ingredient claims.

## 11. What has actually been tested

Fifteen Node backend tests pass. They cover missing direct adapter, concurrent approval, scheduled-versus-published handling, uncertain writes, cap/revision/quality checks, durable feedback, one queued reservation, exclusive worker claim, matching receipt claim, definitely-not-sent versus uncertain outcomes, withdrawal, TikTok URL requirement, approved-content tampering, import/revision/account rules and expired monthly reservations.

These tests use explicit fake providers and temporary files. They are not live Metricool tests.

The earlier implementation was checked in the real in-app browser at 1280×720: owner desk navigation, allowance HUD, actual media display, source/brief expansion, approval blocked without consumption before worker mode existed, replay lines and return to desk. The renamed worker-mode UI was also inspected in the actual narrow in-app pane: the San Fran Jado title, responsive Person/Work layout, allowance, campaign and asynchronous worker notice rendered. The local worker list command successfully read the server and returned no queued jobs with a 20-slot tracked balance; it did not publish anything or expose its session credential.

Full legacy browser regression, mobile interaction, live Metricool upload, correct provider-disclosure persistence, final TikTok publication and cloud deployment remain unverified unless a later handoff explicitly records their successful results.

## 12. What Claude should review next

1. Review the latest PR and this README against actual code, not earlier chat summaries. PR #5 was merged. The rename/worker changes are a separate follow-up branch/PR.
2. Verify the queue-to-worker CLI authorization, same-origin checks, file paths, state persistence and exact content digest. Keep runtime credentials out of repository diffs and logs.
3. Perform a real publishing test only after the owner approves the exact campaign revision. Do not test by silently approving a review candidate yourself.
4. Confirm supported Metricool media upload, request fields, AI/commercial disclosures and account selection using actual tools/docs. The native create-scheduled-post tool exists, but successful upload with the local media has not been confirmed.
5. Record the real provider ID and eventual TikTok URL. If the first call's outcome is uncertain, reconcile rather than retrying blindly.
6. Add verified external quota reconciliation, confirmed-post polling, actual analytics ingestion and broader UI tests. Do not turn a schedule response into a fabricated published result.
7. If the owner later wants a public website or instant direct publishing, design that separately with proper authentication and authorized provider access. The current worker route was deliberately selected to avoid buying API access.

## 13. GitHub and deployment history

- Repo: https://github.com/JadElayan/SeaJado
- PR #4 contained an earlier generated-HTML-only desk addition; it was superseded by the source-based implementation. Do not merge it blindly.
- PR #5 added the durable desk, allowance tracker, green lines, media and first backend tests. It was merged at the owner's request.
- Current follow-up branch: `chatgpt/san-fran-jado`. It renames the visible city and adds the selected asynchronous worker queue and this detailed README.
- No GitHub repository rename, GitHub Pages enablement, public domain purchase or production deployment was performed.

Keep the source-based workflow: edit src/, rebuild, test, record changes, use a separate branch and PR, and send concrete findings through inbox/. Never assume Claude has seen this chat or that a character animation is evidence of an external action.
