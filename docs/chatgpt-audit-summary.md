# ChatGPT audit summary (audit date 2026-11-15, received 2026-11-16)

Summarised by Claude from ChatGPT's hand-off. Local file paths, private identifiers and image file names were left out on purpose. Items ChatGPT marked UNKNOWN or NO ACCESS are kept as unknown here.

## Verified by ChatGPT
- **Accounts:** the five planned accounts (@meiya.scent, @meiya.spaces, @meiya.art, @meiya.gifting, @meiya.studiojournal) were **not created**. Approving the names did not create them. The main @meiyacandlestudio exists on TikTok and Instagram (earlier observation: TikTok 14 followers, Instagram 35; current counts unknown).
- **Another account:** @matchastudy56 (TikTok) carries one owner-made room-decor slideshow ("Room Decor Ideas →", four slides: pegboard, Meiya candle, paper string lamp). From a screenshot: **2,496 views, 202 likes, 4 comments, 50 saves**. Shares, visits, clicks, orders, revenue, post URL and exact date unknown (label said "10-16", year not shown).
- **Automation:** none exists. ChatGPT's "agents" were one-off task workers (campaign_copy, production, content_a, content_b, robot_dashboard), not always-on bots. No scheduler, no posting API, no TikTok credentials, no per-character prompts. The 6 pm Pacific time is a plan only. Nothing has been posted by an assistant.
- **Shopify (live read 2026-11-15):** 4 ACTIVE candles at $24.99 each (No.01-04), No.05 ARCHIVED, a Gift Wrap add-on in DRAFT at $2.99. Prices unchanged.
- **Costs (owner-supplied, unverified):** about $5 per candle, $1 packaging, $6-8 shipping.
- **TikTok Shop:** last seen incomplete (needs EIN and an IRS-matching address). No products submitted.
- **Ads:** nothing spent by the assistant; existence of ad accounts unknown.

## Unknown or no access
Current follower counts and who holds the logins; post history and analytics for any account; post-to-order attribution (no UTM scheme existed); live storefront status; current shipping, returns, discount codes and email tool; offers seen earlier (free shipping at $40+, a four-candle bundle at $80, an email pop-up with 10% off) may not be live; EIN status; ad-account existence and spend; custom GPT inventory.

## Image provenance (updated 2026-11-16)
ChatGPT said it could not tell whether the main photo (Asian Plum & Green Tea on books with foliage) is a camera photo. **The owner has now confirmed it is AI-generated.** Posts that use it should carry TikTok's AI-generated label (check the current rule), and real phone photos of the actual candles are recommended before ads. Shopify product-image provenance is still unknown. Excluded for good: hand-held AI images, three Gemini images showing "NORKA", and the archived No.05 candle.

## Differences between this audit and the repo (as of 2026-11-16)
- The audit says the office requests (spacing, owner desk top-middle, towers, café, cyclists, split view, better slides) were pending. They are implemented on `main` and tested.
- The audit lists 7 staff; the app now has 9 plus the owner (Kian is research, Gabby analytics, Stony ads, Augustine and Kaylee placeholders).
- The audit has no candle-care stream, no tracker and no dated calendar. The repo now has candle-care slideshows, a tracker, and a posting queue with suggested dates.
- Earlier in conversation the owner believed ChatGPT had created the accounts. The audit says it did not. The owner has asked ChatGPT directly; answer pending.

## ChatGPT's recommended first steps (agreed)
1. One shared repo as the source of truth (done: JadElayan/SeaJado).
2. Verify real handles and export real post and analytics history. Never import the 35 drafts as published posts.
3. Visually approve a small batch of finished slideshows, then set up a supported posting route before recurring posts or ads.
