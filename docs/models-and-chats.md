# Which AI model for which job, and how to split the work across chats

Written 2026-11-16. Model names change quickly, so this is about tiers. Check what your Claude and ChatGPT plans currently offer. Everything here assumes subscriptions only: no API keys, no API spend.

## Tiers
- **Top tier**: Claude Fable 5.2 or Opus 5.5; ChatGPT's best reasoning model. Slowest and uses the most of your plan's limit. Use sparingly, for decisions that are expensive to get wrong.
- **Mid tier**: Claude Sonnet 5.5; ChatGPT's default model. The daily workhorse.
- **Small tier**: Claude Haiku 5.5; a ChatGPT mini/fast model. Cheap, fast, fine for formatting and copy-paste work.

## Job to tier
| Job | Who | Tier | Why |
|---|---|---|---|
| Strategy, offers, brand direction, budget decisions | Bilal / owner | Top | One bad decision costs more than the extra usage |
| Competitor research with web search | Kian | Top | Quality and honesty about sources is the whole point |
| Drafting slides, captions, hooks | James | Mid (top for a final brand-voice check) | Volume work; needs good writing, not deep reasoning |
| Reading tracker results, spotting patterns | Gabby | Mid | The tracker itself is plain code, no model needed |
| Ad hook variants | Stony | Mid (top for budget/offer calls) | Many variants, cheap to test |
| Email drafts | Remy | Mid | Writing |
| Posting checklists, catalog facts, formatting | Sam, Liam | Small | Mechanical; always recheck facts against Shopify |
| Comment replies | Cleo | Small (mid for outreach notes) | Short and repetitive |
| Second opinion on a big decision | Owner | Ask both Claude and ChatGPT | Compare the answers |

Images: ChatGPT's image generator is fine for mood or backgrounds. Never use it for the candle or label; original Meiya photos only.

## Using several chats at once ("boss and workers")
The repo is the shared memory. Chats do not see each other, so every chat reads `AGENTS.md`, `CLAUDE_HANDOFF.md` and `CHANGELOG.md` first and records what it did.

- **Boss chat (top tier):** decides priorities, reviews and merges pull requests. Does not do bulk work.
- **Worker chats (mid or small tier), one job each, each owning different files:**
  1. Research: writes only `research/`.
  2. Content: writes only the slideshow data and captions.
  3. Analytics: writes only the tracker code.
  4. Ads, email and community plans: write only `docs/` or `plans/`.
  5. World art: writes only the scene drawing code.
- **Rules:** one chat per file at a time, one branch per chat (`claude/<job>`), never push to `main`, never commit keys or private business records.
- **Prerequisite (done):** `meiya-office.html` used to be one big file, so two chats editing it would collide. The app is now split into `src/js/*` (01-core, 02-helpers, 03-weather, 04/05 characters, 06-city, 07-office, 08-cafe, 09-views, 10-nav) plus `src/styles.css`, so different chats can own different files. After any change run `python3 tools/bundle.py`. Still avoid two chats editing the same file.
- **Cost:** every chat draws on your plan's usage limit. Two or three at once is plenty.
