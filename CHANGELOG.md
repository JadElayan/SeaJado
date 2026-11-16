## San Fran Jado + asynchronous publishing worker — 2026-11-16 (chatgpt/san-fran-jado, Codex)
Files: AGENTS.md, README.md, README_SAN_FRAN_JADO_BACKEND.md, docs/WORKER_PROMPT.md, docs/PUBLISHING_AND_HANDOFFS.md, src/index.html, src/js/06-city.js, src/js/10-nav.js, src/js/11-workflow.js, server/server.mjs, server/workflow.mjs, tools/worker-job.mjs, tests/workflow.test.mjs, meiya-office.html, inbox/for-claude.md.
- Owner renamed the visible city; repository/storage identifiers preserved.
- Owner selected queue → ChatGPT worker → existing Metricool connector; no direct API subscription purchased.
- Added real queued state, reserved slots, authenticated local import/claim/receipt commands, content/media fingerprints, withdrawal, higher-revision import and uncertain-write protection. Single-server lock prevents competing instances.
- Added detailed backend README and installed prompt documentation; updated the existing daily 6 p.m. worker successfully.
- Validation: 15 backend tests pass; renamed responsive UI and worker list command verified; duplicate-server start rejected. No live external upload/publication or unattended run verified.

## Campaign handoffs and allowance — 2026-11-16 (chatgpt/campaign-workflow, Codex)
Files: src/js/11-workflow.js (new), src/js/07-office.js, src/index.html, src/styles.css, meiya-office.html, server/*, tools/bundle.mjs, tests/workflow.test.mjs, media/*, docs/PUBLISHING_AND_HANDOFFS.md, inbox/for-claude.md, .gitignore.
- New campaign desk with saved photo option v2, actual MP4, research-to-creative decisions and feedback history.
- Top-left allowance: verified 0/20 baseline; tracked reservations; explicitly not a live Metricool quota feed.
- Recorded-handoff green line replay, respecting motion pause; no fake autonomous agents.
- Local durable backend with exact revision validation, duplicate prevention, monthly cap, uncertain-outcome handling and server-only adapter contract.
- Publishing BLOCKED: no website publishing adapter, no credentials/plan upgrade purchased, no real provider write. Approve returns a concrete error instead of faking publication. See docs for next integration work.
- Tests: six backend tests pass; real browser desk/source/preview/blocked approval/replay/return verified at 1280×720. No full legacy/mobile/live-provider test.


# Change log

## Production briefs, connected pipeline, flow lines, launchers — 2026-11-16 (branch `claude/production-briefs`, Claude)
- Removed the 35 illustrated posts and the three earlier candidate videos. Three new researched briefs in `briefs/` (Gifting problem, Scent / tea quiz, Room decor arrow) with six TikTok-formatted slides, per-slide ChatGPT Images prompts, sources and measurement plan.
- Slides are text overlays (safe zones) on ChatGPT-generated pictures; an "IMAGE PENDING" placeholder shows until `media/<id>-bg-<n>.png` exists. New `GET /api/briefs` and `POST /api/slides`; `tools/finish-post.mjs` makes the MP4 and imports it as review. `tools/bundle.*` generate `src/data/briefs.js`.
- Desk: cards show the real stage, "Copy ChatGPT image prompts", "Build final slides". Opens on "In production" when nothing awaits review.
- Office: green/gold handoff lines are always drawn (from the briefs when there is no server data), with a legend; click a line to open your desk.
- Characters: Stony darker, Kaylee and Augustine black hair, Sam's hair sides trimmed.
- Launchers `Start San Fran Jado.bat/.command`, README run instructions, `docs/PRODUCTION_PIPELINE.md`, worker prompt and inbox note.
- Tests: 24 backend, full browser suite updated and passing. Not verified: a real Metricool/TikTok upload; the AI pictures do not exist until ChatGPT makes them.

## Claude review of PR #6 — 2026-11-16 (branch `claude/review-fixes`)
See `docs/CLAUDE_REVIEW_2026-11-16.md`. Fixed: Windows path gap in static serving, staff panes wiped by the campaign override (now tabs), phone header overlap, AI-label confirmation on receipts, `localhost` accepted, honest button/alt wording; added `SEAJADO_RUNTIME`, `tests/server.test.mjs` (HTTP layer), three illustrated review candidates in `candidates/` and `tools/render-candidates.cjs`. Tests: 23 backend + 65 browser pass. Not verified: any real Metricool upload or TikTok publication.

## Content v2, owner desk and post packages — 2026-11-16 (branch `claude/content-v2-desk`, Claude)
Files: `src/js/09-art.js` (new), `09-content.js` (new), `09-desk.js` (new), `09-views.js`, `07-office.js`, `10-nav.js`, `src/styles.css`, `tests/office.test.cjs`, `meiya-office.html`.
- **Why:** the owner found the old content weak (one AI photo reused on every slide). Rebuilt from the research playbook.
- **Art engine (`09-art.js`):** original illustrations drawn in code (tea cup, plum branch, jasmine, yuzu and orange, osmanthus, books, lamp, gift, candle-care diagrams, a generic jar) on a colour palette per scent, editorial serif headlines inside TikTok's safe area. No stock images; the AI reference photo is now used on only 2 of 35 posts.
- **Content (`09-content.js`):** all 35 planned posts rewritten (5 accounts x 7 days from Tue 17 Nov at 6 pm Pacific): Gifting, Scent / tea, Candle care, Spaces, Studio / art. Each names the intern who "submitted" it (Bilal, James, Kian, Kaylee). Rules kept: no prices or offers, scent notes are not ingredients, only verified notes (No.04, No.02), 240 g soy wax and bamboo wick. The 10 old drafts were replaced.
- **Owner desk (`09-desk.js`):** click your desk. Cards show who submitted each post, when and for which account. Open, Approve, Send back (with a note for the intern), Mark as posted. A red count of posts waiting appears on your desk in the office.
- **Post package:** one tap downloads a ZIP: slide PNGs, caption, tagged link and a posting checklist (including the AI-label reminder where the AI photo is used). Valid ZIP built in the browser, no library.
- **Sam's queue:** now shows only posts you approved; ticking Posted logs the post for Gabby once.
- **Tests:** 64 checks pass, including desk flow, send-back note, ZIP validity, queue and all 35 posts rendering.

**Honest limits:** nothing posts automatically; the five new accounts still do not exist; the illustrations are original art, not product photos, so they show mood, not the real jar. A real photo shoot of the four candles is still recommended for ads.

## Photo is AI-generated, and the inbox — 2026-11-16 (branch `claude/chatgpt-audit-update`, Claude)
- Owner confirmed the main reference photo is AI-generated. Updated the app note, playbook (with a TikTok AI-label note and a real-photo shoot recommendation), audit summary, `CLAUDE_HANDOFF.md` and `AGENTS.md` (rules 11-12). Product claims must not go beyond what the real candle looks like.
- New `inbox/` (README, `for-chatgpt.md`, `for-claude.md`): a shared message board so Claude and ChatGPT can pass messages through the repo with one-line prompts instead of long pastes. First message to ChatGPT asks for the account status and analytics. It needs to be on `main` for ChatGPT to read it.

## ChatGPT audit applied — 2026-11-16 (branch `claude/chatgpt-audit-update`, Claude)
Files: `src/js/07-office.js`, `src/js/09-views.js`, `research/playbook-v1.md`, `docs/chatgpt-audit-summary.md` (new), `CLAUDE_HANDOFF.md`, `tests/office.test.cjs`, `meiya-office.html`.
- Recorded ChatGPT's hand-off as `docs/chatgpt-audit-summary.md` (sanitized). Key corrections: the five new accounts do **not** exist; no automation or analytics access exists; photo provenance is unknown.
- Sam's desk and queue now say the five accounts do not exist yet.
- Tracker: new button "Add my @matchastudy56 post" loads the one real data point (2,496 views, 202 likes, 4 comments, 50 saves; date approximate, other metrics unknown). Still empty until you click it.
- New 10th slideshow "Room decor · arrow hook" copies the arrow hook and caption of the owner's own post, so the tracker can test the hook alone.
- Liam: store facts and unverified offers (free shipping $40+, $80 bundle, 10% pop-up, Gift Wrap draft). Stony: rough break-even math from the owner's cost numbers. Playbook: evidence, store facts, photo-provenance question.
- `CLAUDE_HANDOFF.md` now starts with a status update; the Song Chao PR is on hold pending the owner (ChatGPT advised holding it too).

## Song Chao research — 2026-11-16 (branch `claude/song-chao-research`, Claude)
- Added Song Chao to `research/2026-11-16-competitor-research.md` from the details the owner supplied (retail listings only; labelled unverified) and a short "ideas to test, not copied" list in the playbook. Removed the Song Chao question from the ChatGPT intake prompt. Rebuilt `meiya-office.html`.

## World, weather, file split and tracker import — 2026-11-16 (branch `claude/office-redesign`, Claude)
Files: `src/` (new, split app), `tools/bundle.py`, `meiya-office.html` (now generated), `research/*`, `docs/models-and-chats.md`, `AGENTS.md`, `tests/office.test.cjs`.

- **File split:** the app now lives in `src/` (`index.html`, `styles.css`, `js/01-core … 10-nav`, `data/`). Edit `src/`, then run `python3 tools/bundle.py` to rebuild the single double-click file `meiya-office.html`. `src/index.html` also opens directly. Plain scripts (no modules), so both work from a local file. This is the groundwork for several chats working in parallel on different files (see `docs/models-and-chats.md`); not started yet.
- **Names:** email and retention is **Augustine** (goes by "Agu"); creators and community is **Kaylee**. Both are still placeholders.
- **Weather (`03-weather.js`):** day, overcast, rain, night. Auto follows the real clock (night after about 7:30 pm, a rain shower roughly one 20-minute block in five); the "Weather" button forces one and remembers it. Lit windows, street-lamp glow, moon and stars, rain streaks and puddle ripples in the city, and the weather shows through the office and café windows.
- **Office life:** staff leave their desks every so often (never more than two at once) to get coffee, chat or report to your desk, with a walking step, blinking, and a mug in hand. Every desk has a mug with steam and a personal prop (sticky notes, headphones, bar chart, calendar, magnifier, candle, ad sign, envelope, gift box). Posters ("Invest in yourself", "Test. Learn. Repeat."), a coffee corner, a candle display shelf and a flickering candle on your desk.
- **Matcha café interior (the bigger map):** click the café in the city. Decor only; nothing is sold or connected. Menu board, barista, tables with candles, string lights.
- **Dialogue box:** Stardew-style guide dialogue with typewriter text (instant with reduced motion), plain flat panel with no wooden frame. Header shows the real clock and weather.
- **Tracker:** "Get results from ChatGPT (no typing)": copies a request that includes your logged posts, and imports the CSV ChatGPT replies with (updates existing rows by id). The tracker never reads TikTok itself.
- **Research:** Salt & Stone sells candles too (corrected); added Diptyque; **Song Chao could not be found**, so it is not researched (needs spelling or link). Notes on getting metrics via API added to the playbook.
- **Left out on purpose:** mini-game and seasonal events (owner asked to wait).
- **Tests:** 57 checks in real Chromium, all pass, including weather modes, café, walkers, paste import, tracker verdict logic, persistence, CSV, slides, mobile.

**Not done / blockers:** accounts the owner says ChatGPT created are unverified here (need handles). No competitor post or ad viewed directly. No ad account, Shopify or TikTok connection. Song Chao unresearched.

## Research, new roster and tracker — 2026-11-16 (branch `claude/office-redesign`, Claude)
Files: `meiya-office.html`, `research/2026-11-16-competitor-research.md`, `research/playbook-v1.md`, `docs/models-and-chats.md`, `AGENTS.md`, `tests/office.test.cjs`, `CHANGELOG.md`.

- **Roster (9 staff + owner):** Bilal marketing lead; James content creation (now also layouts and creative); Gabby analytics; Sam posting; Kian research (his shop-ops tasks moved to Liam as catalog and pricing); Stony ads; Remy email and retention (placeholder); Cleo creator and community (placeholder). Remy and Cleo are placeholder characters with invented names and looks; rename or redraw them. Every desk shows a suggested model tier.
- **Research (Kian):** first pass on Boy Smells, Salt & Stone, Le Labo, Maison Margiela Replica, Otherland, Homesick, Brooklyn Candle Studio and the category. Done by web search only; TikTok, Instagram and the Meta Ad Library could not be opened, so no competitor post or ad was actually viewed. Every claim is labelled Reported / Vendor / Unverified / Opinion with a link. Salt & Stone appears to be a body-care brand, not candles; flagged. The research is readable in the app (Kian and Bilal).
- **Playbook v1 (Bilal):** five content pillars, slideshow rules, measurement rules, ad test plan, 14-day order of work.
- **New slideshows (James):** 6 new drafts built from the research (gift problem-hook, tea-order quiz, candle-care tunneling, 3 candle habits, winter room reset, label close-up) plus the 3 originals kept as baselines for A/B comparison. Only verified facts, no offers, no prices, other scents shown as type cards (never with the wrong label). New card slide style; text moved below the candle on book slides so the label stays readable.
- **Tracker (Gabby):** log each post (hook, caption, images used, slide count) and type in views, likes, comments, shares, saves, visits, clicks, orders, revenue. Compares by pillar, hook type, hook length, slide-1 image, caption question, caption length, slide count, account, slideshow, against orders / saves / clicks / engagement / revenue per 1k views. Verdicts only after 3+ posts and 1,000+ views. Stays empty until real data is entered. CSV export and import. Stored in the browser (`meiya-tracker-v1`).
- **Posting queue (Sam):** checklist with suggested dates, copy caption, copy tagged link; ticking "Posted" logs the post for Gabby once. It does not post anything.
- **Ads (Stony):** plan, hook-variant ideas and a link tagger (`utm_*` per slideshow and account). No ad account; nothing spent.
- **Tests:** `node tests/office.test.cjs`, 45 checks in real Chromium, all pass (9 desks + owner, panes, tracker verdict logic, persistence, CSV round-trip, queue-to-tracker link, slides, export, mobile).

**Not done / blockers:** no competitor post or ad was viewed directly (needs screenshots from the owner or allowed hosts). No accounts, ad account, Shopify or TikTok connection. No offer, price or video assets decided. The HTML should be split into modules before several chats work on it at once.

## Office redesign — 2026-11-16 (branch `claude/office-redesign`, Claude)
Files changed: `meiya-office.html` (rewritten), `CHANGELOG.md`, new `tests/office.test.cjs`, `AGENTS.md`, `CLAUDE.md`. `upcoming-posts.html` left untouched as the old baseline.

**What changed**
- World is now 640x360 pixel art (was 480x270), drawn from scratch; the dead hidden legacy page and the 4 MB embedded slide-tool iframe are gone. File is ~380 KB, self-contained, no build step. Edit `meiya-office.html` directly from now on.
- City (Seajado): modern black/white MEIYA skyscraper with red accents and red branding (no Chinese-style roof); glass skyscrapers on both sides (inactive "future project" signs); SF-inspired bay bridge, hills, pyramid spire, pastel row houses; small matcha café at the HQ's lower right; cyclists in bike lanes, cars, pedestrians, flying birds, moving clouds. All windows are drawn by a bounded-grid helper so they stay inside their walls.
- Office: much more spacing; owner desk top-middle behind the team, facing them; 4 + 3 desks laid out in two rows; door back to the city; window views of the skyline.
- Hairstyles (per your request): Bilal small tight curly afro; Gabby curly, medium length, not puffy; Sam and Kian black fringes (Kian's is fuller); Liam and Stony middle part swept to both sides; James unchanged.
- Hair refinements from the inspiration images: Sam and Kian have a tufted black fringe with a small V gap; Liam and Stony have a voluminous centre part swept out to both sides. Your owner character: black slightly-curly centre part, mustache and goatee, light tan skin, medium height (same as James/Sam).
- Centre-part fix: hair is now solid across the top with only a thin parting line (no bald gap). Owner: eyes one row higher, mustache sits under the nose, mouth showing, tapered chin goatee.
- Characters redrawn in a chunky "village" style (big head, dark outline, small body). Original sprites, not copied from any game. Same people, skin/hair/shirt colours; Kian and Stony are visibly short, Bilal/Gabby/Liam tall. Portraits are larger.
- Staff view is now a fixed-viewport split view (two window panes): LEFT person, Now, Next, Plan, desk note; RIGHT the actual work. Panes scroll internally; the page never scrolls or jumps. Under 880px it becomes Person / Work tabs. Back button, Escape and browser Back all work. Notes still use localStorage key `meiya-little-office-v1` (Tony→Liam migration kept).
- Slide viewer (James, Gabby, owner desk): large 9:16 preview, thumbnail strip, previous/next (buttons and arrow keys), caption + slide text beside it, Export slide PNG and Export all. Slides are drawn from the one original Meiya photograph cropped different ways (no redrawn labels). New "Room decor" draft in the requested style (short title, white sans-serif, lifestyle objects, candle placed naturally); the two gift campaigns keep their original text and captions. No testimonials or personal experiences invented.
- Bilal's pane renders the two stream draft files; Sam/Kian/Liam/Stony show short fact cards (same facts as before).
- In-scene HUD: title chip, one-line welcome/instructions, hover labels, quick-pick buttons. No text sections below the world.
- Motion toggle pauses/starts everything; `prefers-reduced-motion` starts paused.

**Claude connector**: `CLAUDE.md` and `AGENTS.md` (shared rules for Claude and ChatGPT). No GitHub Action and no API key: the owner uses Claude Code and ChatGPT with their own subscriptions on their own computer. (An `@claude` Action was added then removed because it needs an API key.)

**Tests run** (real Chromium via Playwright, `node tests/office.test.cjs`, 28 checks, all pass): no console/page errors; city→office→all 7 staff + owner; no page scroll or overflow at 1440x810 and 390x844; Escape/Back/browser-back; notes survive reload; slide next/prev/arrow keys; PNG export; 9:16 preview ratio; motion pause freezes the canvas; reduced-motion starts still. Screenshots reviewed by eye for city, office, staff panes and mobile.

**Not done / blockers**
- Nothing in this app posts, schedules or talks to TikTok, ChatGPT or Shopify. It is a local planning world. The "daily posting agent" does not exist yet; see the note in the PR/chat on what it needs.
- No inspiration material received yet for slide style.
- Prices not shown (recheck live Shopify before ever showing them). TikTok Shop still blocked on EIN. Five accounts still uncreated.
- Visual QA was done at 1440x810 and 390x844 only.

## Handoff baseline — 2026-11-15
- Existing pixel city/office with 7 staff, owner computer, profiles, local notes, motion controls and embedded post preview.
- Last completed character change: James, Bilal, Gabby, Sam, Kian, Liam and Stony, with user-specified hair/skin/height differences.
- Nothing posted/scheduled; five proposed accounts remain uncreated/unconnected. TikTok Shop pending EIN/verification.

