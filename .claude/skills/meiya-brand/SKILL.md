---
name: meiya-brand
description: Meiya Candle Studio's brand rules for anything customer-facing — TikTok posts and slides, captions, hooks, photos and image prompts, emails, replies and graphics. Use before writing or reviewing a brief in briefs/, choosing or editing a photo, prompting an image model, or writing any copy that mentions Meiya or its candles.
---

# Meiya brand rules

Owner decisions as of 2026-11-18. The app enforces most of these: `brandLint` in `src/js/09-agency.js` (Stony's check). When this file and the app disagree, the app and `src/data/products.json` win; tell the owner.

## 1. Simple words
- Few, plain words. Don't try hard, don't be clever, don't hard-sell.
- The pattern: **"if you like green tea" → "you'll probably like this candle" → "link in bio · meiyacandlestudio.com"**.
- Creator posts (@matchastudy56): 2–8 slides, **8 words or fewer per slide**. Slide 1 sounds like a person (you / my / I) and never names Meiya or the candle.
- No filler: "elevate your", "cozy vibes", "must-have", "treat yourself", "obsessed", "luxury", "game changer"…
- Captions: name the candle exactly, include meiyacandlestudio.com, **1–3 hashtags**.
- The words go **on the picture in TikTok's own font** (TikTok Sans, bundled), drawn like TikTok's text tool: centred near the top, white on dark photos, black in a white box on light photos. That lets ChatGPT post through Metricool. Per post, the owner can switch to "I'll type them in TikTok" (clean photos; the owner posts and presses "Mark as posted").
- Keep the candle clear of the words: frame it in the lower two-thirds.

## 2. Real photos; AI only for close-up product shots
- **Everything is a real photo**: the owner's own photos (best), or photos whose owner gave permission.
- **AI is only for stylised close-up product photos of our candles** (shots a studio would charge a lot for). Every AI product photo waits for the owner's **label check**. Never invent label text, Chinese characters or the logo.
- **No AI scene pictures** (tea, desks, gift boxes, rooms). The check rejects `layout: scene`.
- **Pictures of things (green tea, matcha, jasmine, mandarins, a gift box): use the photo scout** — real photos that are free for commercial use with no credit or permission (CC0 / public domain), with their source recorded:
  `node tools/photo-scout.mjs search "green tea"`, look at the candidates, then `node tools/photo-scout.mjs get <id> "<what it shows>" --library` (Claude, committed) or without `--library` (on the owner's computer).
- Never other people's photos without a free licence, never brand logos or packaging from a scout search, no recognisable people. Other brands' product photos (e.g. Molly Tea's) are theirs; prefer the owner's own photo of the drink.
- Posts with any AI image carry TikTok's AI label (`aiDisclosure: true`, provenance says which images).
- **Frame the candle**: centred and large (`focus` [x, y] and `zoom` 1–3 on the slide). Leave room above it for the TikTok text.

## 3. Molly Tea: No.02 only
- No.02 Jasmine & White Tea is Molly Tea inspired and smells like it (owner confirmed). "If you like Molly Tea / jasmine tea" is allowed **for No.02 only**.
- We sell candles, not Molly Tea: the drink appears **once (slide 1)**, and every other slide is our candle.
- Never compare any other candle with another brand's product.

## 4. Where to buy
- **TikTok Shop is live (2026-11-20).** Write the last slide as "link in bio · meiyacandlestudio.com"; on @matchastudy56 the app turns it into **"tap the link below"** when the post carries a product link (default). The product link itself is added by the owner in TikTok when posting (the API cannot).
- Captions still include meiyacandlestudio.com.

## 5. Fonts and the label look
- Headings: **Cormorant Garamond** (bundled in `src/assets/fonts/`); body: EB Garamond; small spaced uppercase details; Arial only for tiny supporting text.
- Colours: warm off-white #F2F2EF, ink #111111, warm gray #777777, deep red accent ≈ #B60020 (seal/calligraphy only).
- **The illustrated label is the brand's signature**: one candle, plenty of empty space, the label sharp and readable. Clear glass, cream wax, flat wooden wick.
- No thick outlined text, crowded "cozy" props or illustrated generic candles.

## Facts you may use (recheck in Shopify if over 14 days old)
- Four scents, **$24.99 each**: No.01 Yuzu & Sweet Orange, No.02 Jasmine & White Tea, No.03 Mandarin & Osmanthus, No.04 Asian Plum & Green Tea. Notes word for word from `src/data/products.json`.
- **Free shipping over $40** · **all four for $80** · **10% of profits donated** (never "of every sale"; never name a recipient).
- Never: discounts the owner didn't confirm, health/"non-toxic"/"clean-burning" claims, reviews, "best-seller", "hand-poured", gift wrap (until the owner confirms it).

## Before you finish
1. `node --test tests/agency.test.mjs` passes (every live brief passes Stony's check).
2. Render the slides and look at them: candle centred and readable, no slide repeated.
3. Keep the desk at 2–3 posts. Never approve or publish; the owner does.
