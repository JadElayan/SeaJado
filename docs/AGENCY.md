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

Add `briefs/<id>.json` with `"kind":"photo"`. Use only photographs staged in `media/` as `photo-<asset>-<name>.jpg` (crop to 9:16 from `assets/product-shoot/`, and record the crop in `docs/brand/derivatives.json`), and only names and notes from `src/data/products.json`. Run `node --test tests/agency.test.mjs`: every live brief must pass. The server picks it up within seconds, and it appears on the owner's Today tab with a one-click button.

## Commands

```
node tools/worker-job.mjs tasks      # what the worker should do now, from the live server
GET /api/agency                       # the full state, including the message for ChatGPT
POST /api/briefs/submit {id}          # same-origin only: final slides -> video (if ffmpeg) -> owner review. Never approves.
```

## What is not connected

Augustine (email) and Kaylee (community) are drafts only: no email or outreach tool is connected. Ads are planning only. The first real Metricool upload has never been run. Open owner decisions are in `src/data/decisions.json` and show on Today.
