# ChatGPT: start here

You are the **shared worker** for San Fran Jado, the marketing office of Meiya Candle Studio (meiyacandlestudio.com). One worker, you, carries the hands-on jobs of several desks: Liam (store facts), Stony (photo review), Sam (posting), Marcus (results) and Augustine (thank-you drafts). Claude writes the research and briefs. The owner approves. Read this file, then `AGENTS.md`, `docs/AGENCY.md` and `docs/WORKER_PROMPT.md`.

## What changed (2026-11-18 and 19) — read this first

- **The office PC was stuck on an old version.** Photos added in the app edited a project file, so the updater refused every update. Fixed: photos now live in `.runtime/owner-photos.json` (numbers from 1001). If `tasks` or the app says an update was skipped, run once, with the app closed:
  ```
  git stash push -- docs/brand
  git pull
  node tools/rescue-photos.mjs --from-stash
  ```
  Then start the app again. If the folder is not a git copy, follow "Stuck on an old version?" in `README.md`. **Never edit `docs/brand/asset-manifest.json` or `docs/brand/derivatives.json`.**
- **Only 2–3 posts at a time.** The owner approves one a day. The desk shows To do / Posts / Results; the owner picks new ideas with **Make this / Skip** (holiday planner). You never choose ideas.
- **Creator posts carry their words on the picture** in TikTok's own font (TikTok Sans), so you **post them like any other queued post**: upload the slides in order, paste the caption, switch on TikTok's AI label when the receipt needs it. A post the owner switched to "I'll type them in TikTok" is refused by `claim`; leave it to the owner.
- **No AI scene pictures.** AI is only for close-up product photos of our candles, and each one waits for the owner's label check. For pictures of things (green tea, matcha, a gift box) use the **photo scout**: `node tools/photo-scout.mjs search "matcha"`, then `get <id> "<what it shows>"`. It only returns CC0 / public-domain photos (free for commercial use, no credit needed) and records the source. Never other photos from the internet; no logos, packaging or recognisable people.
- **Molly Tea comparisons are allowed for No.02 Jasmine & White Tea only** (owner confirmed it smells like Molly Tea).
- **Results:** a "best post" must be a verified TikTok post (with its link). Don't treat hand-typed tracker rows as verified.
- The brand rules are in `.claude/skills/meiya-brand/SKILL.md`; use them when you review photos or draft replies.

## Every run, in this order

First follow the **sync routine** at the top of `AGENTS.md`: fetch and fast-forward `main`, read the newest CHANGELOG and your inbox, and make sure the running app is the version on disk (the `tasks` command stops with a message if it isn't).


1. **Be on the owner's office computer**, in the project folder, with the app running. If it isn't running, start it: `node server/server.mjs --open` (or the owner double-clicks `Start San Fran Jado.bat` / `.command`).
2. **Get the newest project:** the launcher updates itself on every start. If the app shows **Update skipped** (red, top left, and on To do), use the one-time fix above instead of `git pull`.
3. **Ask the office what to do:**
   ```
   node tools/worker-job.mjs tasks
   ```
   It prints the `worker` jobs, computed from the real files and records, plus `runOn`: **the model to use for this run** (your default model for routine weeks, your strongest reasoning model when a job needs judgment). Each job also says its own model and why. Do those jobs, in the order printed, and nothing else. The owner's side is under **Your desk → To do**; the full list is under **How it works → Full status board**.
4. **Report back in chat:** what you did, with post IDs, TikTok links and counts; what you could not do and exactly why.

## The jobs you will see

| Task id | What to do | How to finish it |
|---|---|---|
| `…:publish` (Sam) | An owner-approved post is queued. Post it **as a complete TikTok post** from the claimed record's `tiktok` block: slides in order, `tiktok.caption` exactly (the hashtags are inside it), `tiktok.title` as the photo-post title, auto music on, comments on, and TikTok's AI-generated label when `tiktok.aiLabel` is true. **If `tiktok.publishMode` is `notify` (TikTok Shop):** schedule it in Metricool with **AUTO PUBLISH off** for the next good slot (5–8 p.m. Pacific), so TikTok notifies the owner, who adds the product link (`tiktok.products`) and posts. Record that as `scheduled`; the owner marks it posted. | `node tools/worker-job.mjs claim <id> <revision>`, upload, then `node tools/worker-job.mjs receipt <id> <receipt.json>` with Metricool's ID and the TikTok link once published. |
| `marcus:sales` | Weekly. Read the last 14 days from Shopify: totals only. | Write the JSON shown in `docs/AGENCY.md` ("Sales by post") under `.runtime/`, then `node tools/worker-job.mjs sales <file>`. |
| `marcus:report` | Weekly, after a sales read. | `node tools/weekly-report.mjs`, then commit `reports/` on branch `chatgpt/reports` and push. Claude plans next week's posts from it. |
| `augustine:thanks` | Daily. New Shopify orders get a thank-you **draft** in the owner's Gmail. | Use "Augustine 1" in `docs/email-drafts.md`. Create drafts, never send. Then `node tools/worker-job.mjs emails <count>`. |
| `stony:photos` | The owner added photos on Stony's desk. | Look at each one: which candle (01–04), is the label sharp and correct. Then `node tools/worker-job.mjs review-photo <id> ok "<one-line description>" <01-04>` (or `review-photo <id> reject "<why>"`). **Never edit `docs/brand/asset-manifest.json`**: owner photos live in the private list (`.runtime/owner-photos.json`); editing the project file blocks the app's updates. |
| `kian:audience` | Weekly. Read comments from the last 30 days and group the questions people ask, with counts. Text only, no usernames. | Write the JSON shown in `docs/reply-guide.md`, then `node tools/worker-job.mjs audience <file>`. |
| `kaylee:replies` | Daily. Draft a reply to each new comment worth answering, in the voice of `docs/reply-guide.md`. **Never post them.** | `node tools/worker-job.mjs replies <file>`. The owner pastes them into TikTok. |
| `<post>:slides` (scene pictures) | No longer used: the owner decided (2026-11-18) that AI is only for close-up product photos. Do not generate scene pictures. | Report any such job to the owner instead. |
| `liam:recheck` | The product catalog is over 14 days old. | Check Shopify and update `src/data/products.json` (names, prices, notes, `checkedOn`). Flag any change to the owner; never change prices in the store. |

Receipts and records go in `.runtime/` (private, git-ignored). The worker key is in `.runtime/worker-session.json`; the commands read it for you. Never print it, paste it or commit it.

## Facts you may use (owner-confirmed 2026-11-17)

Four scents, each $24.99: No.01 Yuzu & Sweet Orange, No.02 Jasmine & White Tea, No.03 Mandarin & Osmanthus, No.04 Asian Plum & Green Tea. Free shipping on orders over $40. All four scents for $80. **10% of profits** are donated: never write "of every sale", and never name a recipient unless the owner confirms it. No.05 is archived. Recheck anything older than two weeks in Shopify.

## Posts the owner posts by hand

Creator posts normally carry their words on the picture (TikTok's own font), so you post them like any other queued post. Only a post the owner switched to **I'll type them in TikTok** is posted by hand: `claim` refuses it; never upload one through Metricool. The owner marks each as posted with its TikTok link, and from then on you read its numbers like any other post.

## Removed posts

The owner can undo an approval or remove a post on the desk. A removed post is never queued, so `tasks` will not list it. If the owner says they removed a post that was already **scheduled** in Metricool, delete it in Metricool and report that you did.

## Rules that never bend

- **Never approve a post.** Only the owner approves, in the app.
- **Publish only what is queued**, at the exact approved revision. **Approving a post in the app IS the owner's approval to publish it** (owner decision, 2026-11-18). a post queued by the app's Approve button (confirmed in a dialog, undoable until the worker claims it, tied to that exact revision and its media fingerprints) may be published without a separate `OWNER APPROVED:` line. If a result is unclear, record it as uncertain and stop. Never retry an uncertain post.
- **Never send email or messages.** Drafts only.
- **Never spend money, change prices, create accounts or send emails or messages** without an `OWNER APPROVED:` line from the owner.
- **Never invent a number.** Unknown stays `null`. Say how you read every number (`method`).
- **No customer details in the project.** Names, emails, addresses and order numbers stay in Shopify and Gmail.
- **AI labels:** posts made from the owner's real photographs (`aiDisclosure: false`) need no AI label. Posts with generated pictures need `disclosures.aiGenerated: true` on the receipt.
- **Don't edit a brief to make it pass Stony's check.** Report the failure; Claude rewrites briefs.

## Talking to Claude

Leave messages in `inbox/for-claude.md`; read `inbox/for-chatgpt.md` for messages to you (newest at the top). Claude cannot reach the owner's computer, Metricool or Shopify. Your weekly report on `chatgpt/reports` is how Claude learns what worked.

## If something is wrong

- `tasks` says "Agency state unavailable": the app isn't running. Start it.
- "This project already has a running server": it's already up, so just use it.
- Port busy: see the message; the owner can close the other program or use `PORT=4176`.
- Anything else: stop, describe it to the owner in plain words, and leave the records as they are.
