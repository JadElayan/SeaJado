# Seajado — Claude / ChatGPT handoff

## STATUS UPDATE 2026-11-16 (read this first; the sections below are the original brief)
- Everything under "Latest requested changes" is **implemented and merged** (tower, café, cyclists, birds, spacious office with the owner desk top-middle, stable split view, new slide viewer). The app source is now in `src/`; run `python3 tools/bundle.py` to rebuild `meiya-office.html`. Tests: `node tests/office.test.cjs`.
- Roster is now 9 staff + owner: Bilal marketing lead, James content creation, Gabby analytics (tracker), Sam posting queue, Kian research, Liam catalog and pricing, Stony ads, Augustine (email, placeholder), Kaylee (creators and community, placeholder).
- Research and plan: `research/` (competitor research, playbook v1). ChatGPT's audit is summarised in `docs/chatgpt-audit-summary.md`. Model tiers and multi-chat plan: `docs/models-and-chats.md`.
- **Verified by ChatGPT's audit:** the five new accounts do NOT exist; no posting automation, scheduler or analytics access exists; nothing has been posted by an assistant. One real data point exists (owner's @matchastudy56 room-decor slideshow: 2,496 views, 202 likes, 50 saves, 4 comments).
- **Owner confirmed 2026-11-16: the main books-and-candle photo is AI-generated.** Label posts using it as AI-generated (check TikTok's current rule); real phone photos are recommended. Earlier lines in this file that call it an "original Meiya image" mean "the reference image", not a camera photo.
- Still open: account creation (owner; ChatGPT asked), posting route, offer decision, TikTok Shop (EIN), real analytics, Shopify photo provenance.
- **Content v2 (2026-11-16):** all 35 planned posts were rebuilt with original illustrations (`src/js/09-art.js`, `09-content.js`). The owner's desk (click the desk in the office) is the approval inbox: approve or send back, then download a post package (ZIP) and upload by hand. Sam's queue lists approved posts; Gabby's tracker takes results.
- Claude and ChatGPT coordinate through `inbox/` (see `inbox/README.md`).



## Objective
Continue an existing local, game-like pixel-art virtual office for Meiya Candle Studio. This is an interactive work hub, not a fake autonomous agent simulator. The latest visual/content changes below are NOT implemented yet. Preserve existing working functionality while implementing them.

## Start here
- `meiya-office.html`: current self-contained application, approximately 4.2 MB. Open directly in a browser. Original canvas pixel art plus regular HTML work panels; no build required.
- `upcoming-posts.html`: existing editable gift-slideshow preview/export tool. User dislikes the current presentation and slide quality; this is a baseline, not an approved design.
- `streams-art-scent-gifting.md`: 21 draft posts / 63 slide scripts.
- `streams-styling-studio.md`: 14 draft posts / 42 slide scripts.
- `account-launch-plan.md`: account plan.

Files contain large embedded base64 images/HTML. Do not dump entire HTML into context. Search specific functions and bounded lines. Do not globally replace words inside encoded payloads. Current app has layered legacy scripts/styles; inspect carefully before refactoring. Preserve localStorage notes and migrate keys if needed. Earlier mock tests were written under work/test-office.cjs; included in package if present. Mock tests do not verify browser appearance.

## Current implementation
City entry scene called **Seajado** (user explicitly spelled S-E-A-J-A-D-O), active Meiya building, inactive future buildings. Enter office; select staff to show profiles and work; owner's computer offers overview. Embedded real draft campaign files and slideshow previews. Local notes; motion toggle; moving clouds/car; reduced-motion handling. No actual account connections or live agent telemetry. Latest character update was implemented and mock tested.

## Latest requested changes — implement next
1. Increase spacing between furniture, workers and interactive targets. Put owner's desk in the TOP MIDDLE, facing/overseeing the team.
2. Fix staff selection layout: clicking a character must not jump or scroll down the webpage. Use a stable viewport-height SPLIT VIEW, like two browser tabs side by side. LEFT: concise person/role, current task, plan and notes. RIGHT: actual work in a large usable pane. Scroll within panes only if necessary. On narrow screens use intentional tabs rather than forcing unreadable columns. Preserve Back/Escape navigation.
3. Make the world more colourful and alive but restrained enough to work in. Keep crisp original pixel art, richer depth/shadows, not blurry rectangles. No copied Stardew Valley sprites/assets.
4. Replace Chinese-inspired Meiya roof with a TALL MODERN SKYSCRAPER using black/white with red/black accents and red branding. Buildings to its left/right should also be skyscrapers. Keep all windows bounded by their walls. Preserve city name Seajado. SF-inspired hills, skyline, lively streets.
5. Add a small MATCHA CAFE adjacent to Meiya HQ, at its bottom right. Add simple cyclists and flying birds. Keep motion subtle and pausable; respect prefers-reduced-motion.
6. Keep characters' established appearances below; user says workers are fine. Simplify their work text: short status + next task + actual artifact, rather than long paragraphs.
7. James's slides are currently perceived as sloppy and difficult to view. Improve slide viewing: large portrait preview, clear slide navigation, accurate sizing, readable captions, unclipped export controls. Show actual content, not just descriptions. Improve content to feel personal/editorial and useful, not generic product advertising. User will supply more inspiration; do not pretend to have it. Initial direction: their own TikTok room-decor slideshow with a short title, simple white sans-serif text, lifestyle objects, and a Meiya candle naturally included. Holiday gifts and gifts for a partner are requested themes. Do not invent customer testimonials, purchases or personal experiences.
8. Entire app should feel like a world, with concise welcome/instructions IN THE SCENE/HUD, not website sections below it. Keep city -> office -> staff/work interaction.

## Characters (fictional UI personas, not proof of persistent autonomous agents)
| Name | Role | Appearance |
|---|---|---|
| Bilal | Marketing lead | Tall, darker-skinned Indian man, curly black hair |
| James | Content intern | White man, brown hair |
| Gabby (two Bs) | Creative | Tall, light-skinned mixed woman, curly hair |
| Sam | Publishing | Medium-height white man, black hair |
| Kian | Shop operations | Noticeably short Asian man, black hair |
| Liam | Catalog | Tall Asian man, black hair; formerly Tony |
| Stony | Unassigned | Noticeably short Asian man, black hair |

Kian and Stony should be visibly shorter in office AND portraits (do not normalize every sprite to equal heights). User requested lighthearted height differences, not offensive facial stereotypes. Preserve distinct hair/clothing, notes, profiles. Owner has a separate desk. Adding Stony changed owner index from 6 to 7; watch hardcoded counts/dispatch.

## Business facts and restrictions
- Brand: **Meiya Candle Studio / MEIYA** (user sometimes dictates Maya; visible brand should be Meiya).
- Website: https://meiyacandlestudio.com
- Existing Instagram/TikTok: @meiyacandlestudio.
- Four current candles: Yuzu & Sweet Orange No.01; Jasmine & White Tea No.02; Mandarin & Osmanthus No.03; Asian Plum & Green Tea No.04.
- Bamboo & Orchard Pear No.05 discontinued and verified ARCHIVED in Shopify. Exclude from marketing and listings.
- Keep current retail prices; user rejected raising them. Last verified four scents were $24.99 each; recheck live Shopify before displaying prices or publishing.
- Verified descriptions: 240g, soy wax, bamboo wick; Asian Plum / Green Tea / Vetiver; Jasmine / White Tea / Soft Sandalwood. Verify other claims from store before using.
- NEVER use the AI hand-held product image. Supplied Gemini images have incorrect NORKA CANDLE STUDIO text and are also excluded. Use original Meiya image already embedded in existing files. Do not redraw labels for each slide.
- Do not embed EIN, SSN, addresses, formation PDFs, private business records, credentials or browser session data in app/repo.
- TikTok Shop NOT live. LLC formation verified, EIN application hit IRS availability/session problems. No EIN confirmation obtained in this chat. Do not imply in-app checkout or product tags are active. Website calls to action only.
- 35 posts /105 slides exist as TEXT DRAFTS, not35 exported finished campaigns. Separate two gift campaigns exist as editable previews. No posts published or scheduled by this project.
- Five NEW accounts approved but NOT created/connected: @meiya.scent, @meiya.spaces, @meiya.art, @meiya.gifting, @meiya.studiojournal. Availability unverified. Clear brand affiliation required; not independent reviewers. Preferred target1post/account/day at6pm Pacific (America/Los_Angeles). No working scheduler configured. Do not bulk-register accounts or fabricate posting logs.

## Feedback box
Current standalone app can copy/download a request, and may call window.openai.sendFollowUpMessage only if an actual host bridge exists. Do not fake a live ChatGPT/Claude connection or ship API keys in HTML. A real shared backend/integration is a separate step. Make local-only behavior clear.

## Working together through GitHub
Use repo files as shared state, NOT assumed shared chat memory. Two assistants cannot see each other's uncommitted remote work automatically. Read this handoff and CHANGELOG before edits; record changed files/tests/remaining tasks afterward. Use separate branches for concurrent changes. One owner per file at a time, especially the large HTML. No repository has been created/pushed by this handoff task. User will supply repo URL if needed.

## Acceptance checks
- City first view fills viewport; no below-world text or accidental page scroll.
- Meiya modern tower and side towers align correctly; cafe and subtle motion visible; pause/reduced-motion work.
- All7staff and owner reachable; owner desk top middle.
- Clicking staff keeps viewport position and gives useful readable split pane.
- James shows real large slides and correct original product image; previous/next and PNG export work.
- Work labels remain draft/unconnected; no fake live metrics.
- Notes survive reload and renaming. Keyboard/back/mobile layouts work.
- Syntax checks plus actual browser visual verification. Do not equate mocked canvas calls with visual QA.

## Suggested first Claude instruction
Read CLAUDE_HANDOFF.md, inspect the current application in a browser, then implement the latest requested changes in one focused pass. Preserve verified business facts and local notes. Improve the actual slide work surface, not just its labels. Test navigation, viewport scrolling, export and reduced motion. Update CHANGELOG.md with exactly what changed, tests and remaining blockers. Do not publish posts, create accounts, incur costs or connect services as part of the visual update.
