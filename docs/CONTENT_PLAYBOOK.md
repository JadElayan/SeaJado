# Content playbook: how Meiya gets noticed and sells

Written 2026-11-18 from a research pass on how candle, fragrance and diffuser brands market on TikTok. Stony's check (`brandLint` in `src/js/09-agency.js`) enforces the rules below. A brief that breaks them never reaches the owner's desk.

## What the research says (and how sure we are)

The sources are mostly third-party marketing analyses, not brand data, so treat them as patterns to test, not proof.

| Pattern | Who | Source | What we take from it |
|---|---|---|---|
| A restrained voice and iconic visual codes; growth through word of mouth and creators, not hard selling | Le Labo | [Latterly](https://www.latterly.org/le-labo-marketing-strategy/), [NoGood](https://nogood.io/blog/growth-product-marketing/) | The brand account stays quiet and consistent. Our label art is the iconic code. |
| Most sponsored posts are on TikTok, mostly with small creators (under 1K average views); the ad hook is a person asking "what are you wearing?" | Salt & Stone | [Modash](https://www.modash.io/breakdowns/salt-and-stone-influencer-marketing-strategy), [OptiMonk](https://www.optimonk.com/saltandstone-marketing-breakdown) | Sales content should look like a person's post, not an ad. |
| Influencers describe scents by comparing them to familiar things; creator content is reused as ads | Pura | [Hashtagpaid](https://hashtagpaid.com/banknotes/how-pura-sells-the-sense-of-smell-even-across-digital-platforms), [OptiMonk](https://www.optimonk.com/pura-marketing-breakdown) | The "if you like ___, you'd like this" format. |
| Hooks like "POV: you like functional and aesthetic things for your home"; a "Sunday reset" routine | Vitruvi | [Admanage](https://admanage.ai/ad-library/vitruvi), [Particl](https://www.particl.com/vitruvi/our-new-air-waterless-diffuser-spotted-in-it's-first-sunday-reset-it's-laundry-day-records-are-playing-tea-is-hot-and-our-new-rosy-glow-scent-fills-the-space-1144887-a6631864) | The "POV: a small moment" format. |
| Scent is invisible on screen, so the pitch is the mood and the notes | Candle ad guides | [Podcads](https://podcads.ai/industries/candles-fragrance/tiktok) (vendor) | Every format sells a moment, a comparison or the label, never "buy our candle". |
| Photo slideshows: 5–10 slides, slide 1 is the hook, one consistent style, a save prompt at the end; lists and how-tos save best | Slideshow guides | [Nestscale](https://nestscale.com/blog/tiktok-photo-carousel-ideas.html), [PostNitro](https://postnitro.ai/blog/post/tiktok-photo-mode-guide-carousel-posts-2025) (vendors) | Creator posts are 5–8 slides and end with a save prompt. |
| Some scheduling tools can't post TikTok photo slideshows through the API | Guides, mid-2026 | [PostNitro](https://postnitro.ai/blog/post/tiktok-carousel) (vendor) | Our pipeline also makes a video of every post, so the worker can upload either. |
| Our own data: the room-decor list on @matchastudy56 reached 2,505 views and 202 likes | Us | Metricool, 2026-10-17 | The list format is the first thing to repeat. |

Voluspa's "5.7M views" claims ([Osmoz](https://www.osmoz.fr/en/?p=14158)) contradicted themselves, so we don't use them.

## Two accounts, two jobs

**@meiyacandlestudio: the brand catalogue** (3–5 frames)
- Quiet, editorial, consistent: the real product, one scent per post, serif type, the label art as our signature.
- Someone who finds us from a creator post visits this account to check we're real and beautiful. It has to look like a shop worth buying from.
- Formats: **scent-scene** and **label-art**.
- It only posts automatically once Metricool is connected to @meiyacandlestudio. Until then the worker skips it and the desk tells you to post it yourself.

**@matchastudy56: creator slideshows** (2–8 slides)
- Plain and simple (owner, 2026-11-18): "if you like green tea" → "you'll probably like this candle" → "link in bio · meiyacandlestudio.com". A few words per slide (8 or fewer), nothing clever, no hard sell.
- The words are drawn on the picture in **TikTok Sans** (TikTok's own open-source font), the way TikTok's text tool draws them, so ChatGPT can post it through Metricool. On any post the owner can switch to **I'll type them in TikTok**: the pictures stay clean and the owner posts it and presses **Mark as posted**.
- Holiday season: lead with gifts ("gift idea for your matcha friend"). No.02 Jasmine & White Tea is Molly Tea inspired and smells like it: "if you like jasmine tea / Molly Tea" (allowed for No.02 only).
- This is where reach and sales come from.
- Formats: **room-list**, **pov-moment** and **scent-compare**.

## AI studio photos (owner decision, 2026-11-18)

When real photos aren't good enough, ChatGPT generates clean studio shots, like assets 29 and 30: warm grey backdrop, soft light, one candle, the real label reproduced exactly.
- The engine gives the worker a `james:studio-<no>` job for any scent with fewer than 3 usable photos. The job lists that scent's real label references.
- The worker hands each photo in with `node tools/worker-job.mjs photo <file.jpg> <01-04> "<description>"`.
- **Every generated photo waits for your label check** on Stony's desk (name, number, notes, small print). Until you press "Label is right", no post can use it. Rejected photos are never used.
- A post using an AI photo must say so (`ai: true` on the slide, `aiDisclosure: true`, provenance naming the images). The worker must switch on TikTok's AI-generated label, and the receipt has to confirm it.

## Every post states its thinking (enforced)

Each brief has `thinking.audience`, `thinking.insight`, `thinking.whyStop` and `thinking.whyBuy` (40+ characters each), so a weak idea is visible before anything is made. Stony's check rejects a brief without them.

## Pictures: real photos, AI only for product shots (owner rule, 2026-11-18)

- **AI is only for stylised close-up product photos of our candles** (the kind a studio shoot would cost a lot to get), and each one waits for the owner's label check.
- **Everything else is a real photo**: the owner's own photos (best), or photos whose owner gave permission. No AI scene pictures; Stony's check rejects `layout: scene`.
- Never take other people's photos off the internet for posts. Other brands' product photos (for example Molly Tea's) are theirs; prefer the owner's own photo of the drink.
- Keep it simple: the comparison picture appears once (slide 1). Every other slide sells our candle.

## The formats

| Format | Account | Shape | Checks |
|---|---|---|---|
| `product-card` | brand | studio shot with name and **price** → label close-up → notes and website (Boy Smells-style) | the live price on a slide; exact notes |
| `scent-scene` | brand | store's scene line on the hero photo → candle name → exact notes → quiet website close | a notes slide that matches the live product page |
| `label-art` | brand | the jar or label close-up → what the artwork shows → which scent → close | |
| `room-list` | creator | personal hook (no brand name) → 3–6 numbered items, the candle is not item 1 → save prompt | ≥3 numbered items; candle not first |
| `pov-moment` | creator | "pov: …" → 3–5 beats of the moment, the candle mid-way → save prompt | |
| `scent-compare` | creator | "if you like ___" (photo of the drink) → "you'll probably like this candle" (the candle) → "link in bio" | only owner-confirmed comparisons |
| `gift-for` | creator | "gift idea for your ___ friend" → the candle (name, price) → "link in bio" | holiday season |

**Every creator post:** slide 1 sounds like a person (you, my, I, pov) and doesn't name Meiya or the candle; the last slide says where to buy (link in bio); at least one slide shows the real candle; the caption carries the website.

**Every post:** a hook of 10 words or fewer; no filler ("elevate your", "cozy vibes", "must-have"…); only confirmed facts and offers; fragrance notes word for word; no repeated or near-identical photos; 1–2 hook variants to test.

## What would make the biggest difference next: photos

Creator posts need everyday photos, not just studio shots. Take these on your phone in daylight, one candle per photo, and add them on Stony's desk:

1. The candle on your desk next to a cup of tea (matcha or green tea).
2. The candle on a bedside table at night, **lit**.
3. A bookshelf with the candle on one shelf.
4. Hands placing the candle down (real hands are fine; we never generate hands).
5. Close-ups of each label: No.01, No.02 and No.03 (there are none of these yet).
6. A window ledge in the morning, the candle with the window light behind it.
7. Your Sunday reset: laundry folded, window open, candle on the dresser.
8. A gift moment: the candle with ribbon or tissue paper.
9. All four candles in a row on wood.
10. The first burn: a full melt pool after 2–3 hours.

Each new photo unlocks new posts automatically: once three reviewed photos of one scent exist, the engine asks Claude for a brief.

## How it improves itself

The weekly loop (`docs/AGENCY.md`) reads sales and post numbers. The loop feeder turns the best post into follow-ups, and hook tests compare one change at a time. Formats that win get more posts; formats that don't, stop. That's how the system gets better each week instead of guessing.

## Framing photos

Any photo slide can set `zoom` (1–3) and `focus` [x, y] (0–1, the point to centre, usually the candle). Check the render and adjust until the candle is centred and large.
