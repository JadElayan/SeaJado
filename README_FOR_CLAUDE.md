# Claude: start here

Current handoff: 2026-11-16. Project: San Fran Jado, the local marketing office for MEIYA Candle Studio. Repository: JadElayan/SeaJado.

## Read in this order

0. docs/AGENCY.md: the engine that drives every desk (added 2026-11-17). docs/CONTENT_PLAYBOOK.md: the two accounts, the formats, the research behind them and the photo shot list (added 2026-11-18).

1. This file, then AGENTS.md and the newest CHANGELOG.md entries.
2. docs/brand/BRAND_GUIDE_V1.md and docs/brand/asset-manifest.json.
3. src/data/branding.json, docs/WORKER_PROMPT.md and docs/AGENT_CONNECTIONS.md.
4. README_SAN_FRAN_JADO_BACKEND.md and docs/PRODUCTION_PIPELINE.md for implementation details.

CLAUDE_HANDOFF.md contains historical instructions. Its statements about Gabby, Stony as an ads intern, missing photos and no connected tools are superseded by this handoff and the current source. Read it for history, not as the current task list.

## What is merged

PRs #6–#10 are merged. Main at this handoff: 4234c6f701cad81756d700153f2cbf6b344b3ece. This includes the publishing backend, image request queue, staff tool panels, Marcus, Stony's brand role, automatic concept reconciliation and reference assets. Older PR #4 contains an obsolete draft workflow; do not merge its old bundled HTML over the current implementation.

Merged does not mean deployed. This is a local application; Claude in the cloud cannot assume access to the owner's local server, runtime queue or ChatGPT connectors.

## Brand and original images

28 owner attachments are preserved unchanged in assets/product-shoot/2026-11-16/. There are 23 unique files; the manifest lists exact paths, dimensions, hashes, duplicates, provenance and usage restrictions. Do not count repeated jars as additional products. Do not describe every reference as an authenticated camera original: the pack also contains designs and screenshots.

Direction: quiet, modern East Asian art-led product photography. Prefer the supplied candle photographs with simple crops, exposure adjustments and restrained text. Default to three or four frames: product hero, detail/angle, scent notes, optional CTA. Use warm off-white, ink black, warm gray and a restrained deep red seal accent. Preserve the actual labels, scent/artwork pairing and logo; never invent label text or redraw Chinese characters with AI.

Stony owns brand review. The current policy is generationReady: false, status references-reviewed-rebrief-required. Old concepts need rewriting around selected new photos before generation can resume. Do not silently remove this hold just to process a queue.

Six media/gift-impossible-v1-bg-*.png files are AI-generated old-direction drafts. They are shared for continuity, not approved brand examples. Human label review is pending. See docs/brand/GENERATED_GIFT_BACKGROUNDS.md.

The website was observed with a Shopify preview bar. Its donation wording conflicts between 10% of sales and 10% of profits; do not advertise either until clarified. Verify live offers, prices and product claims before using them. No.05 is archived; focus on No.01–04.

## Team and real capabilities

These are named responsibilities supported by one shared ChatGPT worker, not nine continuously running models.

| Person | Responsibility |
| --- | --- |
| Bilal | Marketing strategy and short product-first briefs |
| Kian | Cited research |
| James | Images and final slides |
| Marcus | Actual analytics; replaces Gabby |
| Sam | Exact approved revision in publishing queue |
| Liam | Shopify product facts, notes and offers |
| Stony | Brand direction, reference selection and creative review |
| Augustine | Email drafts |
| Kaylee | Creator/community drafts |

Shopify and Metricool reads were verified through ChatGPT's native connections. Email, ads and community sending are not verified integrations. Do not send messages, spend, change prices or create accounts without explicit owner authorization. Never commit credentials or private business records.

## Actual workflow

1. Save a concept as briefs/*.json. While the local server runs, it reconciles new concepts at startup and every ten seconds into deduplicated image requests. Existing campaign IDs are skipped; blocked jobs do not automatically retry.
2. The shared daily ChatGPT worker runs at 6 p.m. America/Los_Angeles when the computer, app, tools and server are available. Saving a brief does not instantly wake a model. The worker processes at most one six-image job per run and respects the brand hold.
3. Generated images need actual portrait PNG files and per-image inspection notes. Ready means files saved; human label/brand approval remains separate.
4. Owner builds final slides in the app. tools/finish-post.mjs produces an MP4 from actual final slides and imports it for review.
5. Owner approval queues the exact reviewed revision and media fingerprints. The shared worker may then use the native Metricool route if upload and required disclosures are supported.
6. Scheduled is not published. Publication needs a provider receipt and verified TikTok URL; uncertain results block retries.

No successful assistant upload or TikTok publication has been confirmed. Last checked campaign rows were review-only. Focus account: @matchastudy56; limit 20 posts/month and at most one queued post/day. The quota display is a checked baseline with local reservations, not a live provider feed. Three real analytics rows were read; missing saves, clicks and sales attribution remain unknown.

## Claude's next work

- Inspect the manifest and actual selected photographs. Rewrite old gift/decor/quiz concepts as simple product-shot slideshows; use fresh IDs where an existing campaign would collide (tea-order-quiz-v1 already exists).
- Wire selected references correctly. Current image-job validation accepts a single filename under src/assets/ or media/, not nested assets/product-shoot/ paths. Stage documented derivative/reference copies into an allowed location or carefully extend and test validation. Do not claim the new photos are connected merely because they are in GitHub.
- Have Stony review the resulting briefs and references before changing generation readiness. Keep generation and publication approvals separate.
- Keep exact scent/artwork pairing and provenance. Verify current offers and resolve donation wording before copy uses them.
- Pass finished work through the local review queue. Coordinate with ChatGPT through committed files and inbox/; do not assume direct assistant-to-assistant messaging or shared private runtime.

## Meiya brand skill

`.claude/skills/meiya-brand/SKILL.md` holds the owner's brand rules in one place (simple words, real photos with AI only for close-up product shots, Molly Tea for No.02 only, link in bio, fonts and label look, confirmed facts). Claude Code loads it automatically for customer-facing work. Keep it in step with `brandLint` and `src/data/products.json`.

## Photo scout

For slide-1 pictures of things (tea, matcha, flowers, gifts), search real free photos instead of generating them: `node tools/photo-scout.mjs search "green tea"`, look at them, then `get <id> "<description>" --library` and commit the photo and the manifest entry. Only CC0 / public domain; no logos, packaging or recognisable people. In this sandbox Node needs `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.

## Plugins Claude uses (installed 2026-11-18)

Use these skills when doing the matching work, and still follow this repository's rules (Stony's check wins over any plugin advice):
- **Writing posts:** `social-media-skills:tiktok-photo-mode` (slide plan, completion), `hook-writer`, `caption-writer`, `seasonal-and-moment-marketing` (holiday gifting), `content-research-and-sourcing` (verify claims).
- **Pictures:** `image-generation:image-generation` and `social-media-skills:image-prompt` for scene prompts ChatGPT generates; `social-media-skills:ai-image-editing` for crops and extensions (never invent label detail). Canva (`canva:*` skills and tools) for designs the owner wants to edit by hand.
- **Planning and results:** `marketing:campaign-plan`, `marketing:performance-report`, `social-media-skills:analytics-and-reporting` (native numbers only, never invented).

## Run and validate

Requires Node.js. From the repository root:

```sh
node server/server.mjs
# Open http://127.0.0.1:4175/src/index.html
node tools/bundle.mjs
node tools/worker-job.mjs list
node tools/worker-job.mjs images
node tools/finish-post.mjs <brief-id>
node --test tests/workflow.test.mjs tests/server.test.mjs tests/image-jobs.test.mjs
```

The last implementation run passed 34 backend tests. That is historical verification, not a substitute for testing your changes. For UI changes, inspect the real browser before reporting success. The single meiya-office.html is a bundled preview; the server is required for the production queue.

Edit source in src/, rebuild the bundle after source changes, and record changes/checks/blockers in CHANGELOG.md. Use your own claude/<topic> branch and a pull request; never push directly to main. Keep .runtime/ private and ignored; it contains local credentials and operational records. Do not print its secrets, copy it to GitHub or assume it travels with a checkout.
