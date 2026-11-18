# Comment replies (Kaylee)

The worker drafts; the owner pastes the reply into TikTok. Nothing is posted automatically. Every draft is checked with `replyCheck()` (the same claim and filler rules as posts), and anything it flags shows on Kaylee's desk.

**Voice:** calm, warm, specific, short (one or two sentences, 150 characters at most). Sound like the studio owner, not a brand account. No emoji walls, no "OMG", no hard selling.

**Answer only with real facts** from `src/data/products.json`: names, numbers, fragrance notes, $24.99, free shipping over $40, all four for $80, 10% of profits donated. If you don't know, say you'll check, or leave the comment for the owner.

**Good patterns**
- Scent question: "No. 04 is plum and green tea with a soft vetiver base, more garden than sweet."
- Where to buy: "It's on our site, link in bio."
- Compliment: "Thank you, the label is drawn like an old print. Glad it caught your eye."
- Gift question: "All four scents are $80 together, a nice way to find a favourite."

**Never:** links in the reply, discounts or codes, claims about health, sleep, "clean" or "non-toxic" burning, comparisons with other brands, invented reviews or "best seller", arguing with critics, replying to spam or anything hostile (skip it and leave it for the owner), or anyone's username.

**Worth answering:** questions, purchase intent ("where can I get this"), thoughtful compliments, gift questions. Skip one-word comments, emoji-only comments, spam.

Import format for `node tools/worker-job.mjs replies <file>`:
```json
{"checkedOn":"2026-11-18","drafts":[{"postUrl":"https://www.tiktok.com/@matchastudy56/video/...","comment":"what does it smell like?","reply":"No. 04 is plum and green tea with a soft vetiver base, more garden than sweet."}]}
```
Audience import for `node tools/worker-job.mjs audience <file>`:
```json
{"checkedOn":"2026-11-18","method":"Metricool comments export for @matchastudy56, last 30 days, grouped by hand","questions":[{"q":"What does No. 04 smell like?","count":12,"source":"tiktok"}]}
```
