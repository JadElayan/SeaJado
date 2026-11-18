# How the agency works (the engine)

San Fran Jado is a marketing agency of nine named desks. It does not run nine AI models. One engine, `src/js/09-agency.js`, reads the real project files and saved records. It decides where every post is, what each desk holds, who is waiting on whom, and what each AI should do next. The office lines, the desk dots, the **Today** tab, each desk's **Right now** card, `GET /api/agency` and `node tools/worker-job.mjs tasks` all come from that one function, so they always agree.

A stage counts as done only when its file or record exists. With no server, the app says it is in preview mode and shows file stages as unknown.

## The pipeline

| # | Desk | Done when | Who does the work |
|---|---|---|---|
| 1 | Liam: product facts | the brief has `facts.checkedOn`, and `src/data/products.json` is under 14 days old | ChatGPT worker (Shopify) |
| 2 | Kian: research | the brief has cited sources (link, what was seen, what was decided) | Claude |
| 3 | Bilal: brief | the brief has frames and a caption | Claude |
| 4 | Stony: brand check | `brandLint()` passes (see below) | automatic; failures go to Claude |
| 5 | James: slides | the post is on your desk | you press **Build slides and send to my review** (photo posts) |
| 6 | You: approval | you approve that exact revision | you |
| 7 | Sam: posting | the worker returns a Metricool receipt with a TikTok URL | ChatGPT worker |
| 8 | Marcus: results | the published post is in the tracker | ChatGPT worker reads Metricool; you add the numbers it cannot get |

The lines in the office are the eight handoffs. Green means work was handed over. Gold means work is waiting at the next desk. Red means it is blocked there. Faint means nothing has been handed over yet.

## Stony's gate: what "not slop" means here

`brandLint(brief, products)` rejects a brief that:
- uses anything other than the owner's real photographs (old AI-picture concepts are held), a screenshot or the stylised pour image;
- has fewer than three or more than four frames, the same photo twice, or two near-identical shots (from the asset manifest);
- has a hook over 10 words, any slide over 12 words, or filler such as "elevate your", "cozy vibes", "must-have", "luxurious" or "self-care";
- states fragrance notes that differ from the live product page;
- mentions a price, discount, free shipping, bundle, the donation, a health or safety claim, a review, a popularity claim, a manufacturing claim, or a third-party scent comparison (none of these are verified);
- never names the candle it shows, gives no website, has no frame pointing to the website, or has a caption that is too short or too long, or has the wrong number of hashtags (3 to 5);
- has no test idea, no measurement plan, or a source without a link, an observation and a decision.

Passing the gate is not a human sign-off. Your approval is the human check.

## Writing a new post (for Claude)

Read `docs/CONTENT_PLAYBOOK.md` first: every brief names an `account` (`@meiyacandlestudio` brand catalogue or `@matchastudy56` creator slideshows) and a `format` from the playbook, and the gate enforces that format's rules. Add `briefs/<id>.json` with `"kind":"photo"`. Use only photographs staged in `media/` as `photo-<asset>-<name>.jpg` (crop to 9:16 from `assets/product-shoot/`, and record the crop in `docs/brand/derivatives.json`), and only names and notes from `src/data/products.json`. Run `node --test tests/agency.test.mjs`: every live brief must pass. The server picks it up within seconds, and it appears on the owner's Today tab with a one-click button.

## Sales by post (Marcus)

Once a week the worker reads Shopify totals and imports them with `node tools/worker-job.mjs sales <file.json>`. The record is private (`.runtime/sales.json`) and holds totals only. Any field that could carry a customer's name, email or address is rejected. Format:

```json
{"period":{"from":"2026-11-10","to":"2026-11-23"},"checkedOn":"2026-11-24",
 "method":"Which Shopify report or query, in words",
 "byCampaign":[{"campaign":"plum-green-tea-garden-v1","sessions":12,"orders":1,"revenue":24.99}],
 "tiktokDaily":[{"date":"2026-11-18","sessions":40,"orders":2,"revenue":49.98}],
 "posts":[{"campaign":"plum-green-tea-garden-v1","views":2400,"likes":180,"comments":3,"shares":6,"saves":40}]}
```

Use `null` for unknown and `0` only for a real zero.
- **Exact:** orders whose `utm_campaign` is the post id, meaning the tagged link was used.
- **Estimated:** TikTok-referred orders on the day of a post or the next day, split evenly between the posts live then. Orders outside any post's window stay uncredited.
- TikTok captions cannot hold links, so most sales will be estimates until the bio link carries the newest post's tagged link.
- Marcus's desk shows both kinds. **Apply to Marcus's tracker** writes them into the tracker, and each row's note records how much was exact.

## Confirmed offers (2026-11-17, owner)

Free shipping on orders over $40 and the $80 four-scent bundle are live. The donation is **10% of profits**, never "of every sale". Stony's gate allows exactly these and current product prices, and nothing else. The website heading that still says "of every sale" is an open owner task on Today.

## Standing duties (the engine adds these by itself)

| Job | Who | When |
|---|---|---|
| Recheck the catalog | worker (Liam) | catalog older than 14 days |
| Read Shopify sales and Metricool numbers | worker (Marcus) | every 7 days |
| Write `reports/<date>.md` and push it on `chatgpt/reports` | worker (Marcus) | after each sales read |
| Draft thank-you emails for new orders in Gmail Drafts (count only recorded) | worker (Augustine) | daily |
| Review new photos: confirm candle and label, describe, commit | worker (Stony) | when photos are added |
| Put the newest live post's tagged link in the TikTok bio | you (Sam asks) | after each post goes live |
| Write a brief when 3 reviewed, unused photos of one scent exist | Claude (Bilal) | automatically |
| Write the next briefs when fewer than 3 posts are in the pipeline | Claude (Bilal) | automatically |

## Hook tests

A brief may carry `"hookVariants": ["...", "..."]`. Each becomes its own post (`<id>-hb`, `<id>-hc`) with its own tagged link, identical except for slide 1. It waits ("⏸") until the original has been published for 3 days. The weekly report compares saves and orders per 1,000 views, and only judges once each version has 1,000 views.

## Slide layouts

`"layout":"full"` (default) is the whole photo with words at the top. `"layout":"detail"` is a close-up: `"zoom"` from 1.2 to 3, and `"focus":[x,y]` as fractions of the photo. Words stay at the top, away from the label's own print.

## Photos and the tracker

- **New photos:** Stony's desk → **Add photos**. The original is kept byte for byte under `assets/product-shoot/<date>/`, and a 9:16 crop goes to `media/photo-<id>-<name>.jpg`. Both are recorded in `docs/brand/asset-manifest.json` with `needsReview: true`, and duplicates are refused.
- **Marcus's tracker:** saved on your computer (`.runtime/tracker.json`) through the server, so clearing the browser no longer loses it. Rows from before this change are moved up automatically the first time.

## Ideas taken from other AI marketing teams (2026-11-17)

Compared with a viral "0 employees, 36 AI agents" marketing team. We kept only what helps sell candles, and left out the rest on purpose (the reasons are on the Agency map tab):

- **Morning page** (top of Today): what worked, what customers are asking, what needs you, what the worker does tonight and on which model.
- **Audience listener** (Kian): weekly, the worker reads the comments and saves the questions people ask, with counts and no usernames (`worker-job audience`). The top questions become a Claude job ("write a brief that answers this") and appear in the morning page.
- **Comment replier** (Kaylee): daily, the worker drafts replies in the voice of `docs/reply-guide.md` (`worker-job replies`). Each draft is checked by `replyCheck()` with the same claim and filler rules as posts. You copy each reply into TikTok and mark it done; nothing is posted for you. @handles are blanked before saving.
- **Loop feeder** (Bilal): once 2+ posts have 1,000 views, the best one (orders first, then saves, per view) becomes a Claude job: write 2 follow-ups with `"basedOn"` set.
- **Agency map** (tab on your desk): every job by department, live / drafts / not connected yet, plus what was left out and why.

Left out: AI voiceover (paid API), the whole sales-call department (lead scoring, call booking, CRM, payment links), a DM agent, FAQ builder, review asker, X poster and newsletter.

## Undo approval and removing posts

- **Approve asks you to confirm** before a post is queued.
- **Undo approval** (on an approved card, or in Campaign records) puts a queued post back on your desk and releases its monthly slot. Works until the worker starts uploading it.
- **Remove post** takes a post out for good: it is kept in the records as "removed", never posted, and its brief moves to `briefs/archive/` (a hook test is dropped from its parent's `hookVariants`). Removing an original also removes its unsent hook tests. Briefs still in production have a **Remove** button too.
- Once the worker has started uploading, or the post is scheduled or published, the app refuses and tells you where to delete it: Metricool for scheduled posts, TikTok for published ones. The record stays for your results.

## Which model runs each job

Every job carries a `model` field (tier, Claude model, ChatGPT model, effort, why), set by `routeModel()` under the owner's four rules in [models-and-chats.md](models-and-chats.md). A ChatGPT run uses the highest tier any of its jobs needs. Each desk's "Best model for this job" comes from the same policy.

## Commands

```
node tools/worker-job.mjs tasks      # what the worker should do now, from the live server
node tools/worker-job.mjs sales <file.json> | emails <count>
node tools/weekly-report.mjs         # writes reports/<date>.md and .json for Claude
GET /api/agency                       # the full state, including the message for ChatGPT
POST /api/briefs/submit {id}          # same-origin only: final slides -> video (if ffmpeg) -> owner review. Never approves.
```

## What is not connected

Augustine (email) and Kaylee (community) are drafts only: no email or outreach tool is connected. Ads are planning only. The first real Metricool upload has never been run. Open owner decisions are in `src/data/decisions.json` and show on Today.
