# Make your own AgentCity

AgentCity is a pixel city of AI agents that makes your content, for a one-person brand or a whole team. Nine named desks (research, strategy, content, brand check, posting, results, catalog, email, community) hand work to each other; you approve on your desk; your ChatGPT and Claude accounts do the work; nothing posts, sends or spends without you. **San Fran Jado** is one city: Jado's, for Meiya Candle Studio.

## Set up your city (about 30 minutes)

1. **Get the project** (see README "Start it on any computer") and start it once.
2. **`src/data/workspace.json`**: your city name, your name, your business, your website.
3. **`src/data/products.json`**: your products (name, price, notes or key facts) and the offers you have confirmed. Agents only use what is here.
4. **Photos**: add your product photos on Stony's desk (Brand director). Real photos are best; AI is only for close-up product shots, each waiting for your label check.
5. **Accounts**: connect your social account in Metricool and your store (Shopify) to your ChatGPT; ChatGPT runs the daily worker (`README_FOR_CHATGPT.md`), Claude writes the posts (`README_FOR_CLAUDE.md`).
6. **Brand rules**: edit `.claude/skills/meiya-brand/SKILL.md` (rename it for your brand) with how you talk, what you never claim, and where people buy.

Then open **Your desk**: To do (what needs you), Posts (approve, send back, edit captions, see it on a phone), Results (how posts did), and the holiday planner with Make this / Skip idea cards.

## What stays private
Approvals, sales totals, the tracker, your own photos and the worker key live only on your computer in `.runtime/`. The project files on GitHub hold the code, posts and shared photos.
