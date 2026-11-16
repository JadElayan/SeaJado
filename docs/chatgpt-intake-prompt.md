# Prompt to paste into ChatGPT (to collect everything Claude needs)

Copy everything in the block below into the ChatGPT chat or project that has your accounts and agents set up. Paste its answer back to Claude.

```
I am handing my business's marketing work to a second AI assistant (Claude), and it cannot see anything in this ChatGPT workspace. I need you to write a complete, accurate hand-off from what is ACTUALLY set up here.

CONTEXT
Business: Meiya Candle Studio (website: meiyacandlestudio.com; main accounts: @meiyacandlestudio). Four current candles: Yuzu & Sweet Orange No.01, Jasmine & White Tea No.02, Mandarin & Osmanthus No.03, Asian Plum & Green Tea No.04. Goal: grow online presence and sales through TikTok slideshows (one post per account per day at 6 pm Pacific across five new accounts), then ads.

STRICT RULES
- Only report what you can actually see or what is really configured. Do NOT guess, estimate or invent anything. If you do not know, write "UNKNOWN". If you cannot access something, write "NO ACCESS" and say why.
- Never include passwords, API keys, tokens, 2FA codes, recovery codes, banking details, EIN/SSN or home addresses. Say "exists / does not exist" for those instead.
- Use plain text and the exact section numbers below. Copy instructions word for word where I ask for them.

1. ACCOUNTS
For each account (the five planned ones: @meiya.scent, @meiya.spaces, @meiya.art, @meiya.gifting, @meiya.studiojournal, plus @meiyacandlestudio): does it exist yet? exact handle, platform(s), link in bio, follower count, date created, who has the login (me / you / both), and whether it is a personal or business account. If any account was NOT created, say so plainly.

2. WHAT IS SET UP IN THIS WORKSPACE
List every custom GPT, project, agent, scheduled task, automation or connector related to this business. For each one give: its name, what it is meant to do, what it ACTUALLY does today (be honest if it is only a plan), the tools/connectors it has turned on, and its full instructions copied word for word.

3. POSTING
How are posts made today: fully by hand, drafted by you and posted by me, or posted automatically? Through which tool (TikTok app, a scheduler, an API, agent mode in a browser)? Is anything posted without my approval? Has anything been posted yet? If yes, give a log of the last 30 days as a CSV with exactly this header and one row per post:
id,date,show,pillar,account,hookType,hook,caption,images,slideCount,cta,views,likes,comments,shares,saves,visits,clicks,orders,revenue
(show = a short name for the slideshow; pillar = Gifting, Scent / tea, Candle care, Spaces or Studio / art; hookType = statement, problem, quiz or list; hook = the text on slide 1; images = which images were used, separated by |; use 0 for any number you cannot see.)

4. ANALYTICS ACCESS
Can you read TikTok analytics (views, likes, comments, shares, saves, profile visits, link clicks) for these accounts? How exactly (browser/agent mode, an API, a connector, an export file I upload)? Can you read Shopify orders and revenue, and can you tell which orders came from which post (UTM tags or discount codes)? Say what you can and cannot see.

5. BRAND AND CONTENT
Paste any written brand voice rules, caption styles, hashtag lists, do/don't lists, content pillars, posting schedule and content calendar you have for the next 14 days. List the image files and product photos available (file names and what they show), and say which images are original photos of my candles and which were AI-generated. Flag any AI image that shows wrong text or labels on the candle.

6. BUSINESS STATUS
Shopify: is the store live, how many products, are prices unchanged, current offers or discount codes, shipping rules. Email tool in use (if any) and whether a sign-up form exists. TikTok Shop status (do not give any ID numbers). Any other ad accounts that exist (Meta, TikTok Ads) and whether any money has been spent.

7. COMPETITOR AND INSPIRATION RESEARCH
Only if you have actually viewed them: for Boy Smells, Salt & Stone, Le Labo, Diptyque, Maison Margiela Replica, Otherland, Homesick and the Chinese home-fragrance/diffuser/car-scent brand I call "Song Chao" - list the specific posts or ads you saw (link, platform, hook text, format, offer, rough views if shown). Also tell me the correct spelling, Chinese name and official website of the "Song Chao" brand if you are certain; if you are not certain, say UNKNOWN and do not guess.

8. WHAT IS MISSING
A final list: everything you could not access or do not know, and the three things you think I should do first.

Finish with: "END OF HAND-OFF".
```

Then paste ChatGPT's reply to Claude. Claude will check it against the repo, correct the app (handles, posts, instructions) and load the post log into Gabby's tracker (Import CSV).
