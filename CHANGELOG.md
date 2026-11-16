# Change log

## Office redesign — 2026-11-16 (branch `claude/office-redesign`, Claude)
Files changed: `meiya-office.html` (rewritten), `CHANGELOG.md`, new `tests/office.test.cjs`, `AGENTS.md`, `CLAUDE.md`, `.github/workflows/claude.yml`. `upcoming-posts.html` left untouched as the old baseline.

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

**Claude connector**: `CLAUDE.md` and `AGENTS.md` (shared rules for Claude and ChatGPT) plus `.github/workflows/claude.yml`, which runs Claude Code when someone writes `@claude` in an issue/PR comment. It will NOT run until the repo owner (1) installs the Claude GitHub App on the repo and (2) adds a repo secret `ANTHROPIC_API_KEY` (or `CLAUDE_CODE_OAUTH_TOKEN`). No key is stored in the repo.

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
