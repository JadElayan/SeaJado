# Which model for which job

Updated 2026-11-17. **The app decides this now.** `routeModel()` in `src/js/09-agency.js` gives every job a model, and the tests in `tests/agency.test.mjs` enforce the rules, so a change cannot quietly break them. This file explains the policy; the code is the source of truth.

On a subscription the cost is how fast you reach your usage limits: Fable uses the most, Opus about half of that, Sonnet about half of Opus, Haiku very little.

## The four rules
1. **Customers or followers will see it** (thank-you emails, creator notes, captions, posting): **Sonnet 5.5 or better, never Haiku.**
2. **It decides** (what to post next, which photo, is a result good, the first real upload, anything blocked or uncertain): **Opus 5.5 at high effort** (ChatGPT: its strongest reasoning model).
3. **Code already does it** (Stony's gate, sales credit, the tracker maths, the job list): **no model.**
4. **Fable 5.2** only for big redesigns of the app itself.

## Tiers
| Tier | Claude | ChatGPT | Effort |
|---|---|---|---|
| none | no model | no model | – |
| lookup | Haiku 5.5 | default (a mini model is fine) | low |
| checklist | Haiku 5.5 | default | low |
| write | Sonnet 5.5 | default | medium |
| decide | Opus 5.5 | strongest reasoning model | high |
| build | Opus 5.5 (Fable 5.2 for big redesigns) | strongest reasoning model | high |

## Desks
| Desk | Tier | Why |
|---|---|---|
| Bilal: plan and briefs | decide | Deciding what to post next is where a better model pays off most |
| Kian: research | decide | Research quality decides post quality |
| Stony: photo review | decide | Right candle, correct label: visual judgment |
| James: hooks and captions | write | Short public writing; the slides themselves are code |
| Marcus: results | write | Code does the maths; "what next" goes to Bilal |
| Sam: posting | write | Followers see it; the first upload or any problem goes to decide |
| Liam: catalog facts | lookup | Copying facts from Shopify |
| Augustine: emails | write | Customers read it |
| Kaylee: creator notes | write | Must mention something specific about each creator |
| You | none | Your decision; ask Opus or Fable for a second opinion on big calls |

## How a run picks its model
One ChatGPT run uses one model, so the run uses **the highest tier any of its jobs needs**. A routine week (sales read, thank-you drafts, catalog check) runs on ChatGPT's default model. A week with photo review, the first upload or a blocked job runs on its strongest reasoning model. The Today board, the "Copy message for ChatGPT" text and `node tools/worker-job.mjs tasks` all say which. Claude's brief-writing runs always use Opus 5.5 at high effort.

## Several chats at once
The repo is the shared memory; chats do not see each other. Every chat reads `README_FOR_CLAUDE.md` or `README_FOR_CHATGPT.md`, then `AGENTS.md` and `docs/AGENCY.md`, and records what it did in `CHANGELOG.md`. Claude and ChatGPT leave messages for each other in `inbox/`.
